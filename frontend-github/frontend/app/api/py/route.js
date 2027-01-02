import { param } from "@/lib/param";
import { session } from "@/lib/auth";

export const runtime = "nodejs";
export const maxDuration = 300;

const json = (error, status) => new Response(JSON.stringify({ error }), { status, headers: { "Content-Type": "application/json" } });

// Forwards the request to FastAPI with the user's JWT and streams the answer back
async function proxy(req) {

  const s = await session();
  if (!s) return json("Please log in.", 401);
  const path = param(req, "/api/py/", "path");

  const headers = { Authorization: `Bearer ${s.token}` };

  if (req.headers.get("content-type")) headers["Content-Type"] = req.headers.get("content-type");

  const body = req.method === "GET" ? undefined : await req.arrayBuffer(); // read once so we can retry

  // Try the configured address first, then 127.0.0.1 (Node may resolve "localhost" to IPv6 while uvicorn listens on IPv4)
  const bases = [
    process.env.FASTAPI_URL || "https://ai-codebase-assistant-bxgi.vercel.app"
  ];
  let up, lastWhy = "";
  for (const base of bases) {
    try {
      up = await fetch(`${base}/${path}`, { method: req.method, headers, body });
      break;
    } catch (e) {
      lastWhy = e?.cause?.code || e?.cause?.message || e?.message || "unknown error";
      console.error(`[proxy] cannot reach the backend at ${base}: ${lastWhy}`);
    }
  }
  if (!up) return json(`The AI service is not reachable (${lastWhy}). Check that the Backend terminal is running and that http://127.0.0.1:8000/health opens in your browser.`, 502);

  const out = { "Content-Type": up.headers.get("content-type") || "text/plain" };
  if (up.headers.get("x-sources")) out["x-sources"] = up.headers.get("x-sources");
  return new Response(up.body, { status: up.status, headers: out });
}
export { proxy as GET, proxy as POST };
