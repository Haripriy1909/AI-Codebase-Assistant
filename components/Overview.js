"use client";
import axios from "axios";
import { useEffect, useState } from "react";

const Stat = ({ label, value }) => (
  <div className="card p-5"><div className="text-sm text-ink-soft">{label}</div><div className="mt-1 font-display text-3xl font-bold text-accent">{value}</div></div>
);
const Block = ({ title, rows }) => (
  <div className="card p-5">
    <h3 className="mb-3 font-bold">{title}</h3>
    {rows.length === 0 && <p className="text-sm text-ink-soft">None found.</p>}
    {rows.map(([k, n]) => (
      <div key={k} className="mb-2">
        <div className="mb-1 flex justify-between text-sm"><span className="font-mono">{k}</span><span className="text-ink-soft">{n}</span></div>
        <div className="h-1.5 rounded-full bg-cream-200"><div className="h-1.5 rounded-full bg-pine" style={{ width: `${(n / rows[0][1]) * 100}%` }} /></div>
      </div>
    ))}
  </div>
);

export default function Overview({ project }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    setD(null); setErr("");
    if (!project) return;
    axios.get(`/api/py/projects/${project.id}/analysis`).then((r) => setD(r.data))
      .catch((e) => setErr(e.response?.data?.detail || e.response?.data?.error || "Could not analyse this project. Is the backend running?"));
  }, [project?.id]);

  if (!project) return <p className="px-5 py-8 text-ink-soft">Upload a ZIP or add a GitHub repo to see its overview.</p>;
  if (err) return <p role="alert" className="m-5 rounded-xl border border-red-300 bg-red-50 dark:border-red-500/40 dark:bg-red-500/10 px-4 py-3 text-sm text-red-800 dark:text-red-300">{err}</p>;
  if (!d) return <p className="px-5 py-8 text-ink-soft">Analysing…</p>;
  return (
    <div className="flex-1 overflow-auto px-5 py-6">
      <div className="mx-auto max-w-3xl animate-rise">
        <h2 className="mb-4 font-display text-2xl font-bold">{project.name}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Files" value={d.files} /><Stat label="Code chunks" value={d.chunks} /><Stat label="Functions and classes (approx.)" value={d.functions} />
        </div>
        <p className={`mt-3 text-sm ${d.ai_ready ? "text-accent" : "text-warn"}`}>
          {d.ai_ready ? "AI search is ready. Ask questions in the other tabs." : "AI search is off for this project. Add GEMINI_API_KEY in backend/.env, restart, delete this project and upload it again."}
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <Block title="Languages (by file type)" rows={d.languages} />
          <Block title="Main folders" rows={d.folders} />
          <Block title="Most used packages" rows={d.dependencies} />
        </div>
      </div>
    </div>
  );
}
