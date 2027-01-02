"use client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ChatPanel from "@/components/ChatPanel";
import Logo from "@/components/Logo";
import Overview from "@/components/Overview";
import ProfileCard from "@/components/ProfileCard";
import ThemeToggle from "@/components/ThemeToggle";

const MODES = [
  ["chat", "Chat", "Ask about this project, e.g. Where is authentication handled?"],
  ["search", "Search", "Describe what you’re looking for, e.g. code that retries failed requests"],
  ["bugs", "Find bugs", "Name an area to review, e.g. the payment routes"],
  ["explain", "Explain", "Name a file or function to explain"],
  ["generate", "Generate", "Describe a component or change to build"],
];
const errText = (e) => e.response?.data?.error || e.response?.data?.detail || e.message;

// Size limits of the Dev assistant panel (px wide on desktop, mapped to 50–100% height on phones)
const AW_MIN = 320, AW_MAX = 760, AW_DEFAULT = 390, AW_STEP = 60;
const clampW = (w) => Math.max(AW_MIN, Math.min(AW_MAX, Math.round(w)));

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
);

// One upload control used in the sidebar, the mobile top bar and the empty state,
// so the ZIP upload is always reachable (also on phones, without opening the sidebar)
function ZipPicker({ onFile, disabled, className = "", children }) {
  return (
    <label className={`cursor-pointer ${disabled ? "pointer-events-none opacity-60" : ""} ${className}`}>
      <input type="file" accept=".zip,application/zip,application/x-zip-compressed" className="sr-only" disabled={disabled}
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; onFile(f); }} />
      {children}
    </label>
  );
}

export default function Workspace() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [cur, setCur] = useState(null);
  const [repo, setRepo] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("chat");
  const [view, setView] = useState("chat"); // "chat" or "overview"
  const [panel, setPanel] = useState(null); // mobile overlay: "side" | "assistant" | null
  const [aw, setAw] = useState(AW_DEFAULT); // Dev assistant size
  const [drag, setDrag] = useState(false);
  const [over, setOver] = useState(false); // file dragged over the sidebar
  const dragging = useRef(false);

  useEffect(() => {
    axios.get("/api/auth/me").then((r) => setUser(r.data.user)).catch(() => {});
    axios.get("/api/projects").then((r) => { setProjects(r.data); setCur(r.data[0] || null); }).catch(() => {});
    try { const v = parseInt(localStorage.getItem("assistantWidth"), 10); if (v) setAw(clampW(v)); } catch {}
  }, []);

  useEffect(() => {
    if (!panel) return;
    const key = (e) => { if (e.key === "Escape") setPanel(null); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [panel]);

  function resize(w) {
    const v = clampW(w); setAw(v);
    try { localStorage.setItem("assistantWidth", String(v)); } catch {}
  }
  function startDrag(e) {
    e.preventDefault(); dragging.current = true; setDrag(true);
    document.body.style.userSelect = "none"; document.body.style.cursor = "col-resize";
    const move = (ev) => resize(Math.min(window.innerWidth - ev.clientX, window.innerWidth - 270 - 380));
    const up = () => {
      dragging.current = false; setDrag(false);
      document.body.style.userSelect = ""; document.body.style.cursor = "";
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  }

  async function create(name, source, ingest) {
    let p = null;
    setPanel(null); setLoading(true);
    setStatus("Creating project…");
    try {
      p = (await axios.post("/api/projects", { name, source })).data;
      setStatus("Reading and indexing files. This can take a minute…");
      const { data: r } = await ingest(p.id);
      const full = { ...p, fileCount: r.files };
      setProjects((x) => [full, ...x]); setCur(full); setView("chat");
      setStatus(r.truncated
        ? `Indexed ${r.files} files. This repo is large, so only the first ${r.chunks} of ${r.total_chunks} code chunks were indexed.`
        : `Indexed ${r.files} files.`);
      if (r.embedded === false) setStatus((s) => s + " AI search is off until you add GEMINI_API_KEY and upload again. The Overview tab works now.");
    } catch (e) {
      if (p) axios.delete(`/api/projects/${p.id}`).catch(() => {}); // do not leave an empty project behind
      setStatus(errText(e));
    }
    setLoading(false);
  }
  async function remove(p) {
    if (!confirm(`Delete "${p.name}" and its index?`)) return;
    await axios.delete(`/api/projects/${p.id}`).catch(() => {});
    const rest = projects.filter((y) => y.id !== p.id);
    setProjects(rest);
    if (cur?.id === p.id) setCur(rest[0] || null);
  }
  function onZip(f) {
    if (!f || loading) return;
    if (!/\.zip$/i.test(f.name)) { setStatus("Please choose a .zip file."); return; }
    const fd = new FormData(); fd.append("file", f);
    create(f.name.replace(/\.zip$/i, ""), "zip", (id) => { fd.append("project_id", id); return axios.post("/api/py/ingest/zip", fd); });
  }
  const onRepo = () => repo.trim() && !loading && create(repo.trim().split("/").slice(-2).join("/"), "github", (id) => axios.post("/api/py/ingest/github", { project_id: id, repo }));
  async function logout() { await axios.post("/api/auth/logout"); router.push("/"); }
  const m = MODES.find((x) => x[0] === mode);
  const ah = Math.round(50 + ((aw - AW_MIN) / (AW_MAX - AW_MIN)) * 50); // phone sheet height in dvh

  return (
    <div
      className="grid h-dvh md:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[270px_minmax(0,1fr)_min(var(--aw),calc(100vw_-_650px))]"
      style={{ "--aw": `${aw}px`, "--ah": `${ah}dvh` }}
    >
      {/* ───────── Projects sidebar ───────── */}
      <aside
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); onZip(e.dataTransfer.files?.[0]); }}
        className={`${panel === "side" ? "fixed inset-0 z-40 flex animate-pop" : "hidden"} min-h-0 flex-col overflow-y-auto border-r border-cream-300 bg-cream-50 md:static md:z-auto md:flex md:animate-none`}
      >
        <div className="flex items-center justify-between p-5"><Logo />{panel === "side" && <button className="grid h-9 w-9 place-items-center rounded-xl border border-cream-300 md:hidden" onClick={() => setPanel(null)} aria-label="Close">✕</button>}</div>
        <div className="px-5 pb-4"><ProfileCard user={user} /></div>
        <ZipPicker onFile={onZip} disabled={loading}
          className={`mx-5 mb-2 flex items-center gap-2.5 rounded-xl border border-dashed px-3.5 py-3 text-sm transition ${over ? "border-pine bg-pine/10 text-accent" : "border-cream-300 text-ink-soft hover:border-pine hover:bg-cream-100 hover:text-ink"}`}>
          <UploadIcon /><span><b className="font-semibold">Upload a ZIP file</b><span className="block text-xs opacity-70">or drop it here</span></span>
        </ZipPicker>
        <div className="mx-5 mb-3 flex gap-1.5">
          <input className="input !py-2 text-sm" placeholder="owner/repo or GitHub URL" value={repo} onChange={(e) => setRepo(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onRepo()} />
          <button className="btn !px-3.5 !py-2 text-sm" onClick={onRepo} disabled={loading}>Add</button>
        </div>
        <div className="mx-5 mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-soft">Your projects</div>
        <div className="min-h-[140px] flex-1 overflow-auto px-3">
          {!projects.length && <p className="px-2 text-sm text-ink-soft">No projects yet.</p>}
          {projects.map((p) => (
            <div key={p.id} className={`mb-1 flex items-center rounded-lg transition hover:bg-cream-200 ${cur?.id === p.id ? "bg-cream-200" : ""}`}>
              <button onClick={() => { setCur(p); setPanel(null); }} aria-pressed={cur?.id === p.id}
                className={`min-w-0 flex-1 truncate px-3 py-2 text-left text-sm ${cur?.id === p.id ? "font-semibold text-accent" : "text-ink-soft"}`}>
                {p.name}<span className="ml-2 font-mono text-xs opacity-60">{p.fileCount} files</span>
              </button>
              <button onClick={() => remove(p)} aria-label={`Delete ${p.name}`} className="px-2.5 text-ink-soft transition hover:text-red-500">✕</button>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-cream-300 px-5 py-3.5 text-sm">
          <span className="text-xs text-ink-soft">Signed in</span>
          {user?.isAdmin && <a href="/admin" className="font-semibold text-accent underline">Admin</a>}
          <button onClick={logout} className="font-semibold text-accent underline">Log out</button>
        </div>
      </aside>

      {/* ───────── Codebase chat ───────── */}
      <main className="flex min-h-0 min-w-0 flex-col bg-[radial-gradient(rgb(var(--cream-300))_1px,transparent_1px)] [background-size:26px_26px]">
        {/* top bar: always shows the main actions, also on phones */}
        <div className="flex items-center gap-2 px-3 pt-3 sm:px-5">
          <button onClick={() => setPanel("side")} className="btn-ghost !px-3 !py-2 text-sm md:hidden" aria-label="Open projects">☰<span className="hidden min-[400px]:inline"> Projects</span></button>
          <ZipPicker onFile={onZip} disabled={loading} className="btn !px-3 !py-2 text-sm md:hidden"><UploadIcon /><span>Upload ZIP</span></ZipPicker>
          <span className="ml-auto hidden min-w-0 truncate font-mono text-xs text-ink-soft sm:block">{cur ? cur.name : "No project selected"}</span>
          <button onClick={() => setPanel("assistant")} className="btn-ghost !px-3 !py-2 text-sm max-sm:ml-auto xl:hidden"><span aria-hidden>✦</span> Assistant</button>
          <ThemeToggle />
        </div>
        <div className="flex gap-1.5 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] sm:flex-wrap sm:px-5 [&::-webkit-scrollbar]:hidden">
          {MODES.map(([id, label]) => (
            <button key={id} aria-pressed={view === "chat" && mode === id} onClick={() => { setMode(id); setView("chat"); }} className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition duration-200 ${view === "chat" && mode === id ? "border-pine bg-pine font-semibold text-snow shadow-md shadow-pine/30" : "border-cream-300 bg-cream-100 text-ink-soft hover:-translate-y-0.5 hover:border-pine hover:text-ink"}`}>{label}</button>
          ))}
          <button aria-pressed={view === "overview"} onClick={() => setView("overview")} className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition duration-200 ${view === "overview" ? "border-pine bg-pine font-semibold text-snow shadow-md shadow-pine/30" : "border-cream-300 bg-cream-100 text-ink-soft hover:-translate-y-0.5 hover:border-pine hover:text-ink"}`}>Overview</button>
        </div>

        {status && (
          <div role="status" className="mx-3 mt-2 flex animate-pop items-start gap-2.5 rounded-xl border border-pine/30 bg-pine/10 px-3.5 py-2.5 text-sm text-accent sm:mx-5">
            {loading && <span aria-hidden className="mt-0.5 h-4 w-4 shrink-0 animate-spin360 rounded-full border-2 border-accent/30 border-t-accent" />}
            <span className="min-w-0 flex-1 break-words">{status}</span>
            {!loading && <button onClick={() => setStatus("")} aria-label="Dismiss" className="shrink-0 px-1 opacity-70 hover:opacity-100">✕</button>}
          </div>
        )}

        {!cur && view === "chat" && (
          <div className="mx-3 mt-3 animate-rise rounded-2xl border border-dashed border-cream-300 bg-cream-100/80 p-5 text-center backdrop-blur sm:mx-5">
            <div className="font-display text-lg font-bold">Start with your code</div>
            <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">Upload a ZIP of your project, or add a GitHub repository from the Projects menu.</p>
            <ZipPicker onFile={onZip} disabled={loading} className="btn mt-3"><UploadIcon /><span>Upload a ZIP file</span></ZipPicker>
          </div>
        )}

        <div className={view === "chat" ? "flex min-h-0 flex-1 flex-col" : "hidden"}><ChatPanel key={cur?.id || "none"} endpoint="/api/py/chat" extra={{ project_id: cur?.id, mode }} disabled={!cur} placeholder={m[2]}
          empty={cur ? "Answers come from your indexed files, with file paths cited." : "Upload a ZIP or add a GitHub repo to chat with your code."}
          suggestions={["Give me an overview of this project", "Where is authentication handled?", "Which files should I read first?"]} /></div>
        {view === "overview" && <Overview project={cur} />}
      </main>

      {/* ───────── Dev assistant (any programming question) — resizable ───────── */}
      {panel === "assistant" && <div className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm xl:hidden" onClick={() => setPanel(null)} aria-hidden />}
      <aside
        className={`${panel === "assistant"
          ? "fixed inset-x-0 bottom-0 z-40 flex h-[var(--ah)] animate-pop rounded-t-3xl shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:h-auto sm:w-[var(--aw)] sm:max-w-full sm:rounded-none"
          : "hidden"} min-h-0 flex-col border-l border-cream-300 bg-cream-50 xl:relative xl:z-auto xl:flex xl:h-auto xl:w-auto xl:max-w-none xl:animate-none xl:rounded-none xl:shadow-none`}
      >
        {/* drag handle (desktop) */}
        <div role="separator" aria-orientation="vertical" aria-label="Resize assistant" aria-valuenow={aw} aria-valuemin={AW_MIN} aria-valuemax={AW_MAX} tabIndex={0}
          onPointerDown={startDrag}
          onDoubleClick={() => resize(AW_DEFAULT)}
          onKeyDown={(e) => { if (e.key === "ArrowLeft") { e.preventDefault(); resize(aw + 20); } if (e.key === "ArrowRight") { e.preventDefault(); resize(aw - 20); } }}
          className="group/h absolute -left-1.5 top-0 z-10 hidden h-full w-3 cursor-col-resize touch-none xl:block">
          <span className={`absolute left-1 top-0 h-full w-1 rounded-full transition ${drag ? "bg-accent" : "bg-transparent group-hover/h:bg-accent/60 group-focus-visible/h:bg-accent/60"}`} />
          <span className={`absolute left-[1px] top-1/2 grid h-10 w-2.5 -translate-y-1/2 place-items-center rounded-full border border-cream-300 bg-cream-100 text-[8px] leading-none text-ink-soft opacity-0 shadow transition group-hover/h:opacity-100 ${drag ? "!opacity-100" : ""}`}>⋮</span>
        </div>

        <div aria-hidden className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-cream-300 sm:hidden" />
        <div className="flex items-center justify-between gap-2 border-b border-cream-300 px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-display text-lg font-bold"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />Dev assistant</div>
            <div className="truncate text-xs text-ink-soft">Ask any programming question</div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <div className="flex items-center rounded-xl border border-cream-300 bg-cream-100 p-0.5" role="group" aria-label="Assistant size">
              <button onClick={() => resize(aw - AW_STEP)} disabled={aw <= AW_MIN} aria-label="Make the assistant smaller" title="Smaller" className="grid h-8 w-8 place-items-center rounded-lg text-lg font-bold leading-none transition hover:bg-cream-200 active:scale-90 disabled:opacity-30">−</button>
              <button onClick={() => resize(AW_DEFAULT)} aria-label="Reset assistant size" title="Reset size" className="hidden h-8 min-w-[2.6rem] place-items-center rounded-lg px-1 font-mono text-[11px] text-ink-soft transition hover:bg-cream-200 sm:grid">{Math.round(((aw - AW_MIN) / (AW_MAX - AW_MIN)) * 100)}%</button>
              <button onClick={() => resize(aw + AW_STEP)} disabled={aw >= AW_MAX} aria-label="Make the assistant bigger" title="Bigger" className="grid h-8 w-8 place-items-center rounded-lg text-lg font-bold leading-none transition hover:bg-cream-200 active:scale-90 disabled:opacity-30">+</button>
            </div>
            {panel === "assistant" && <button className="grid h-9 w-9 place-items-center rounded-xl border border-cream-300 xl:hidden" onClick={() => setPanel(null)} aria-label="Close">✕</button>}
          </div>
        </div>
        <ChatPanel compact endpoint="/api/py/ask" placeholder="e.g. How do I debounce an input in React?"
          empty="This chat is separate from your project. Ask about languages, errors, tools or concepts."
          suggestions={["Explain async/await", "REST vs GraphQL?", "How do I undo a git commit?"]} />
      </aside>
    </div>
  );
}
