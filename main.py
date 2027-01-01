import io, logging, os, re, zipfile
from collections import Counter, defaultdict
import httpx, jwt, psycopg
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from google import genai
from google.genai import types
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool

load_dotenv()
log = logging.getLogger("uvicorn.error")
def need(name: str) -> str:
    v = os.getenv(name, "").strip()
    if not v:
        raise RuntimeError(f"{name} is empty. Fill it in backend/.env (see README) and restart.")
    return v

DB, SECRET = need("DATABASE_URL"), need("AUTH_SECRET")

MAX_CHUNKS = 1500


CHAT = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

EMBED = os.getenv("GEMINI_EMBED_MODEL", "gemini-embedding-001")

DIM = 768  # must match vector(768) in prisma/schema.prisma

KEY = need("GEMINI_API_KEY")


ai = genai.Client(api_key=KEY) if KEY else None
def reason(e: Exception) -> str:
    """Short, key-free explanation shown to the user and printed in the backend window."""
    log.exception("Gemini call failed")
    text = str(e).strip() or type(e).__name__
    if KEY:
        text = text.replace(KEY, "***")
    return text.splitlines()[0][:200]


NO_INDEX = ("This project was uploaded before the AI key was set, so it is not indexed for AI yet. "
            "Delete it with the ✕ in the sidebar and upload it again. The Overview tab already works.")
NO_KEY = ("The AI key is not set yet. Get a free key at https://aistudio.google.com/apikey, paste it after "
          "GEMINI_API_KEY= in backend/.env, then restart the backend.")
app = FastAPI(title="Codebase Assistant API")

SKIP = re.compile(r"(^|/)(node_modules|\.git|\.next|dist|build|coverage|venv|__pycache__)/")
TEXT = re.compile(r"\.(ts|tsx|js|jsx|mjs|py|go|rs|java|rb|php|c|cpp|h|cs|swift|kt|json|md|yml|yaml|toml|css|html|sql|sh)$", re.I)


def user_id(authorization: str = Header(...)) -> str:
    try:
        return jwt.decode(authorization.split()[-1], SECRET, algorithms=["HS256"])["sub"]
    except Exception:
        raise HTTPException(401, "Invalid session. Please log in again.")


def owns(cur, pid: str, uid: str):
    cur.execute('SELECT 1 FROM "Project" WHERE id=%s AND "userId"=%s', (pid, uid))
    if not cur.fetchone():
        raise HTTPException(404, "Project not found.")


def embed(texts: list[str], task: str) -> list[list[float]]:
    out = []
    for i in range(0, len(texts), 50):
        r = ai.models.embed_content(
            model=EMBED, contents=texts[i:i + 50],
            config=types.EmbedContentConfig(task_type=task, output_dimensionality=DIM))
        out += [e.values for e in r.embeddings]
    return out


vec = lambda v: "[" + ",".join(map(str, v)) + "]"


def chunks(text: str, size=60, overlap=10):
    lines, i = text.splitlines(), 0
    while i < len(lines):
        body = "\n".join(lines[i:i + size])[:4000]  # embedding input limit
        if body.strip():
            yield i + 1, body
        i += size - overlap


def read_zip(data: bytes) -> list[tuple[str, str]]:
    try:
        z = zipfile.ZipFile(io.BytesIO(data))
    except zipfile.BadZipFile:
        raise HTTPException(400, "This file is not a valid ZIP.")
    names = [n for n in z.namelist() if not n.endswith("/")]
    top = names[0].split("/")[0] if names else ""
    root = top + "/" if names and all(n.split("/")[0] == top for n in names) and "/" in names[0] else ""
    out = []
    for n in names:
        p = n[len(root):]
        if p and TEXT.search(p) and not SKIP.search(p) and z.getinfo(n).file_size <= 100_000:
            out.append((p, z.read(n).decode("utf-8", "ignore")))
    return out


def store(pid: str, uid: str, files: list[tuple[str, str]]):
    with psycopg.connect(DB) as c, c.cursor() as cur:
        owns(cur, pid, uid)
    files = sorted(files, key=lambda f: (f[0].count("/"), f[0]))  # root files (README, package.json) first
    all_rows = [(p, l, b) for p, t in files for l, b in chunks(t)]
    rows = all_rows[:MAX_CHUNKS]
    if not rows:
        raise HTTPException(400, "No readable source files found.")
    if ai is not None:
        try:
            vecs = embed([f"{p}\n{b}" for p, _, b in rows], "RETRIEVAL_DOCUMENT")
        except Exception as e:
            raise HTTPException(502, f"Embedding failed ({reason(e)}). Check GEMINI_API_KEY and GEMINI_EMBED_MODEL in backend/.env.")
    else:
        vecs = [None] * len(rows)  # no key yet: keep the code so the Overview works; AI search needs the key
    n_files = len({r[0] for r in rows})
    with psycopg.connect(DB) as c, c.cursor() as cur:
        cur.execute('DELETE FROM "Chunk" WHERE "projectId"=%s', (pid,))
        cur.executemany(
            'INSERT INTO "Chunk"("projectId", path, "startLine", content, embedding) VALUES (%s,%s,%s,%s,%s::vector)',
            [(pid, p, l, b, vec(v) if v else None) for (p, l, b), v in zip(rows, vecs)])
        cur.execute('UPDATE "Project" SET "fileCount"=%s WHERE id=%s', (n_files, pid))
    return {"files": n_files, "chunks": len(rows), "total_chunks": len(all_rows), "truncated": len(all_rows) > len(rows), "embedded": ai is not None}


@app.get("/health")
def health():
    return {"ok": True}


FN_RE = re.compile(r"(?:function\s+\w+|(?:const|let)\s+\w+\s*=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>|^\s*def\s+\w+|\b(?:class|func|fn)\s+\w+)", re.M)
IMPORT_RE = re.compile(r"(?:from\s+['\"]([^'\"]+)['\"]|require\(\s*['\"]([^'\"]+)['\"]\s*\)|^import\s+(\w+)(?![^\n]*['\"])|^from\s+(\w+)\s+import)", re.M)


def analyze(rows: list[tuple[str, str]]) -> dict:
    """Counts files, languages, folders, functions and imported packages (approximate, no AI)."""
    files, deps_by_file, fns = set(), defaultdict(set), 0
    langs, folders = Counter(), Counter()
    for path, content in rows:
        if path not in files:
            files.add(path)
            langs[path.rsplit(".", 1)[-1].lower() if "." in path else "other"] += 1
            folders[path.split("/")[0] if "/" in path else "(root)"] += 1
        fns += len(FN_RE.findall(content))
        for m in IMPORT_RE.finditer(content):
            name = next(g for g in m.groups() if g)
            if name.startswith((".", "/", "@/")):
                continue
            deps_by_file[path].add("/".join(name.split("/")[:2]) if name.startswith("@") else name.split("/")[0])
    deps = Counter(d for s in deps_by_file.values() for d in s)
    top = lambda c: c.most_common(6)
    return {"files": len(files), "chunks": len(rows), "functions": fns,
            "languages": top(langs), "folders": top(folders), "dependencies": top(deps)}


@app.get("/projects/{pid}/analysis")
def analysis(pid: str, uid: str = Depends(user_id)):
    with psycopg.connect(DB) as c, c.cursor() as cur:
        owns(cur, pid, uid)
        cur.execute('SELECT path, content FROM "Chunk" WHERE "projectId"=%s', (pid,))
        rows = cur.fetchall()
        cur.execute('SELECT count(*) FROM "Chunk" WHERE "projectId"=%s AND embedding IS NULL', (pid,))
        missing = cur.fetchone()[0]
    return {**analyze(rows), "ai_ready": missing == 0}


@app.post("/ingest/zip")
async def ingest_zip(project_id: str = Form(...), file: UploadFile = File(...), uid: str = Depends(user_id)):
    return await run_in_threadpool(store, project_id, uid, read_zip(await file.read()))


class Repo(BaseModel):
    project_id: str
    repo: str


@app.post("/ingest/github")
async def ingest_github(b: Repo, uid: str = Depends(user_id)):
    m = re.search(r"(?:github\.com/)?([\w.-]+)/([\w.-]+?)(?:\.git)?/?$", b.repo.strip())
    if not m:
        raise HTTPException(400, "Enter owner/name or a GitHub URL.")
    headers = {"Accept": "application/vnd.github+json"}
    if os.getenv("GITHUB_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["GITHUB_TOKEN"]
    async with httpx.AsyncClient(follow_redirects=True, timeout=90) as client:
        r = await client.get(f"https://api.github.com/repos/{m[1]}/{m[2]}/zipball", headers=headers)
    if r.status_code != 200:
        raise HTTPException(r.status_code, "Repo not found. For private repos set GITHUB_TOKEN.")
    return await run_in_threadpool(store, b.project_id, uid, read_zip(r.content))


BASE = ("You are a friendly senior engineer helping a developer with their codebase. For questions about the project, "
        "answer from the provided code excerpts and cite file paths in backticks. Use <file_tree> for questions about "
        "project structure. If the material does not contain the answer, say what is missing. If the question is a "
        "general programming or technology question, answer it normally and mention it is not from the project files. "
        "Use simple words and short examples.")
MODES = {
    "chat": "",
    "search": "Task: list the files and line ranges that best match the request, each with one sentence on why.",
    "bugs": "Task: find likely bugs, unsafe patterns and missing error handling, most serious first. For each give the file and location, what is wrong, why it matters and a corrected snippet. Report only real issues you can point to; if none, say so.",
    "explain": "Task: explain the code for someone new to it: purpose, inputs and outputs, step-by-step flow, edge cases, then a one-line summary.",
    "generate": "Task: write or modify code in the project's existing style and libraries. Put each file in its own fenced block whose first line is the file path. Add a short note on assumptions.",
}
GENERAL = ("You are a friendly, expert assistant for developers. Answer any question clearly in simple words, with short "
           "examples where useful, including questions outside programming. Say so when you are unsure instead of guessing.")


class Msg(BaseModel):
    role: str
    content: str


class Chat(BaseModel):
    project_id: str
    mode: str = "chat"
    messages: list[Msg]


class Ask(BaseModel):
    messages: list[Msg]


def log_chat(uid, pid, kind, mode, question, answer, sources):
    try:
        with psycopg.connect(DB) as c, c.cursor() as cur:
            cur.execute('INSERT INTO "ChatLog"("userId","projectId",kind,mode,question,answer,sources) '
                        'VALUES (%s,%s,%s,%s,%s,%s,%s)', (uid, pid, kind, mode, question, answer, sources))
    except Exception:
        pass  # logging must never break a chat


def stream(system: str, msgs: list[Msg], on_done=None):
    contents = [types.Content(role="user" if m.role == "user" else "model", parts=[types.Part(text=m.content)]) for m in msgs]
    acc = []
    try:
        for ch in ai.models.generate_content_stream(model=CHAT, contents=contents,
                                                    config=types.GenerateContentConfig(system_instruction=system)):
            if ch.text:
                acc.append(ch.text)
                yield ch.text
    except Exception as e:
        why = reason(e)
        acc.append(f"[The AI request failed: {why}]")
        yield f"\n\n[The AI request failed: {why}. Check GEMINI_API_KEY and GEMINI_MODEL in backend/.env.]"
    finally:
        if on_done:
            on_done("".join(acc))


@app.post("/chat")
def chat(b: Chat, uid: str = Depends(user_id)):
    if ai is None:
        return StreamingResponse(iter([NO_KEY]), media_type="text/plain")
    try:
        qv = vec(embed([b.messages[-1].content], "RETRIEVAL_QUERY")[0])
    except Exception as e:
        raise HTTPException(502, f"Embedding failed ({reason(e)}). Check GEMINI_API_KEY and GEMINI_EMBED_MODEL in backend/.env.")
    cols = 'SELECT path, "startLine", content FROM "Chunk" WHERE "projectId"=%s'
    with psycopg.connect(DB) as c, c.cursor() as cur:
        owns(cur, b.project_id, uid)
        cur.execute('SELECT count(*) FROM "Chunk" WHERE "projectId"=%s AND embedding IS NULL', (b.project_id,))
        if cur.fetchone()[0] > 0:
            return StreamingResponse(iter([NO_INDEX]), media_type="text/plain")
        cur.execute(cols + " ORDER BY embedding <=> %s::vector LIMIT 8", (b.project_id, qv))
        hits = cur.fetchall()
        cur.execute(cols + ' AND "startLine"=1 AND lower(path) ~ %s ORDER BY length(path) LIMIT 3',
                    (b.project_id, r"(^|/)(readme\.md|package\.json|pyproject\.toml|requirements\.txt)$"))
        basics = cur.fetchall()
        cur.execute('SELECT DISTINCT path FROM "Chunk" WHERE "projectId"=%s ORDER BY path LIMIT 300', (b.project_id,))
        tree = [r[0] for r in cur.fetchall()]
    seen, picked = set(), []
    for h in basics + hits:  # README / package.json always included, then the closest matches
        if (h[0], h[1]) not in seen:
            seen.add((h[0], h[1]))
            picked.append(h)
    ctx = "\n".join(f'<code path="{p}" line="{l}">\n{t}\n</code>' for p, l, t in picked)
    system = f"{BASE}\n{MODES.get(b.mode, '')}\n\n<file_tree>\n{chr(10).join(tree)}\n</file_tree>\n\n<codebase>\n{ctx}\n</codebase>"
    sources = ",".join(dict.fromkeys(p for p, _, _ in picked))
    q = b.messages[-1].content
    done = lambda a: log_chat(uid, b.project_id, "project", b.mode, q, a, sources)
    return StreamingResponse(stream(system, b.messages, done), media_type="text/plain", headers={"X-Sources": sources})


@app.post("/ask")
def ask(b: Ask, uid: str = Depends(user_id)):
    if ai is None:
        return StreamingResponse(iter([NO_KEY]), media_type="text/plain")
    q = b.messages[-1].content
    done = lambda a: log_chat(uid, None, "assistant", "general", q, a, "")
    return StreamingResponse(stream(GENERAL, b.messages, done), media_type="text/plain")
