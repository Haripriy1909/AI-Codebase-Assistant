"use client";
import axios from "axios";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Logo from "@/components/Logo";
import ProfileCard from "@/components/ProfileCard";
import ThemeToggle from "@/components/ThemeToggle";

const Stat = ({ label, value }) => (
  <div className="card p-5"><div className="text-sm text-ink-soft">{label}</div><div className="mt-1 font-display text-4xl font-bold text-accent">{value ?? "–"}</div></div>
);
const Err = ({ text }) => text ? <p role="alert" className="mb-3 rounded-xl border border-red-300 bg-red-50 dark:border-red-500/40 dark:bg-red-500/10 px-4 py-2.5 text-sm text-red-800 dark:text-red-300">{text}</p> : null;
const fmt = (d) => (d ? new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "–");
const onErr = (set) => (e) => {
  if (e.response?.status === 403) window.location.href = "/admin/login";
  else set(e.response?.data?.error || "Could not load this section. Is the backend running?");
};

export default function Admin() {
  const [me, setMe] = useState(null);
  const [stats, setStats] = useState(null);
  const [statsErr, setStatsErr] = useState("");
  const [users, setUsers] = useState(null);
  const [usersErr, setUsersErr] = useState("");
  const [uq, setUq] = useState("");
  const [upage, setUpage] = useState(0);
  const [logs, setLogs] = useState({ rows: [], total: 0, pageSize: 20 });
  const [logsErr, setLogsErr] = useState("");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null);
  const [updated, setUpdated] = useState(null);

  const loadStats = useCallback(() => axios.get("/api/admin/stats").then((r) => { setStats(r.data); setStatsErr(""); }).catch(onErr(setStatsErr)), []);
  const loadUsers = useCallback(() => axios.get("/api/admin/users", { params: { q: uq, page: upage } }).then((r) => { setUsers(r.data); setUsersErr(""); }).catch(onErr(setUsersErr)), [uq, upage]);
  const loadLogs = useCallback(() => axios.get("/api/admin/chats", { params: { q, kind, page } }).then((r) => { setLogs(r.data); setLogsErr(""); }).catch(onErr(setLogsErr)), [q, kind, page]);
  const refresh = useCallback(() => Promise.all([loadStats(), loadUsers(), loadLogs()]).then(() => setUpdated(new Date())), [loadStats, loadUsers, loadLogs]);

  useEffect(() => { axios.get("/api/auth/me").then((r) => setMe(r.data.user)).catch(() => {}); }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { const t = setInterval(refresh, 30000); return () => clearInterval(t); }, [refresh]); // live update every 30 s

  const lock = () => axios.delete("/api/admin/login").finally(() => { window.location.href = "/admin/login"; });
  const t = stats?.totals;
  const max = Math.max(1, ...(stats?.perDay || []).map((d) => d.count));
  const upages = Math.max(1, Math.ceil((users?.total || 0) / (users?.pageSize || 20)));
  const lpages = Math.max(1, Math.ceil(logs.total / logs.pageSize));

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <Logo />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <ThemeToggle />
            <button className="btn-ghost" onClick={lock}>Lock admin</button>
            <Link href="/app" className="btn-ghost">Back to the app</Link>
          </div>
        </div>
        <div className="mt-4 max-w-sm"><ProfileCard user={me} /></div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Admin panel</h1>
        <button className="btn-ghost !py-1.5 text-sm" onClick={refresh}>Refresh</button>
        <span className="text-xs text-ink-soft">{updated ? `Updated ${updated.toLocaleTimeString()} · refreshes every 30 s` : "Loading…"}</span>
      </div>

      <Err text={statsErr} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Users" value={t?.users} /><Stat label="Projects" value={t?.projects} />
        <Stat label="Questions asked" value={t?.chats} /><Stat label="Questions today" value={t?.today} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="card p-6">
          <h2 className="mb-4 font-bold">Questions, last 7 days</h2>
          <div className="flex h-40 items-end gap-3">
            {(stats?.perDay || []).map((d) => (
              <div key={d.t} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-xs text-ink-soft">{d.count}</span>
                <div className="w-full rounded-t-lg bg-pine transition-all duration-700" style={{ height: `${(d.count / max) * 100}%`, minHeight: 4 }} />
                <span className="text-xs text-ink-soft">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="mb-4 font-bold">By mode</h2>
          {stats && stats.byMode.length === 0 && <p className="text-sm text-ink-soft">No questions yet.</p>}
          {(stats?.byMode || []).map((m) => (
            <div key={m.mode} className="mb-2.5">
              <div className="mb-1 flex justify-between text-sm"><span>{m.mode}</span><span className="font-mono text-ink-soft">{m.count}</span></div>
              <div className="h-2 rounded-full bg-cream-200"><div className="h-2 rounded-full bg-gold" style={{ width: `${(m.count / t.chats) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className="card mt-4 p-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="font-bold">Users</h2>
          <input className="input !w-64 !py-2 text-sm" placeholder="Search by name or email" value={uq} onChange={(e) => { setUq(e.target.value); setUpage(0); }} />
          <span className="ml-auto text-sm text-ink-soft">{users ? `${users.total} users` : "Loading…"}</span>
        </div>
        <Err text={usersErr} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-ink-soft"><tr><th className="pb-2">Name</th><th>Email</th><th>Joined</th><th>Last question</th><th>Projects</th><th>Questions</th></tr></thead>
            <tbody>
              {(users?.rows || []).map((u) => (
                <tr key={u.id} className="border-t border-cream-300">
                  <td className="py-2.5 font-semibold">{u.name}{u.isAdmin && <span className="ml-2 rounded-md bg-gold/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-warn">Admin</span>}</td>
                  <td>{u.email}</td><td>{fmt(u.createdAt)}</td><td>{fmt(u.lastActive)}</td><td>{u._count.projects}</td><td>{u._count.chatLogs}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {users && users.rows.length === 0 && !usersErr && <p className="py-3 text-sm text-ink-soft">No users found.</p>}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <button className="btn-ghost !py-1.5" disabled={upage === 0} onClick={() => setUpage(upage - 1)}>Previous</button>
          <span className="text-sm text-ink-soft">Page {upage + 1} of {upages}</span>
          <button className="btn-ghost !py-1.5" disabled={upage + 1 >= upages} onClick={() => setUpage(upage + 1)}>Next</button>
        </div>
      </div>

      <div className="card mt-4 p-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="font-bold">Chat history</h2>
          <input className="input !w-64 !py-2 text-sm" placeholder="Search questions, answers or email" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
          {[["", "All"], ["project", "Project chat"], ["assistant", "Dev assistant"]].map(([k, l]) => (
            <button key={l} aria-pressed={kind === k} onClick={() => { setKind(k); setPage(0); }} className={`rounded-full border px-3.5 py-1.5 text-sm transition ${kind === k ? "border-pine bg-pine text-snow" : "border-cream-300 hover:border-pine"}`}>{l}</button>
          ))}
          <span className="ml-auto text-sm text-ink-soft">{logs.total} results</span>
        </div>
        <Err text={logsErr} />
        {logs.rows.length === 0 && !logsErr && <p className="text-sm text-ink-soft">No chats found.</p>}
        {logs.rows.map((r) => (
          <div key={r.id} className="border-t border-cream-300">
            <button onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id} className="flex w-full items-start gap-4 py-3 text-left">
              <span className="w-40 shrink-0 text-xs text-ink-soft">{fmt(r.createdAt)}<br />{r.user.name}</span>
              <span className="shrink-0 rounded-md bg-cream-200 px-2 py-0.5 font-mono text-xs text-accent">{r.mode}</span>
              <span className="min-w-0 flex-1 truncate">{r.question}</span>
              <span className="text-ink-soft">{open === r.id ? "−" : "+"}</span>
            </button>
            {open === r.id && (
              <div className="mb-4 animate-rise rounded-xl border border-cream-300 bg-cream-50 p-4 text-sm">
                <div className="mb-3 text-xs text-ink-soft">{r.user.email}{r.sources && <> · sources: <span className="font-mono">{r.sources}</span></>}</div>
                <div className="mb-1 font-bold">Question</div><p className="mb-4 whitespace-pre-wrap">{r.question}</p>
                <div className="mb-1 font-bold">Answer</div><p className="whitespace-pre-wrap">{r.answer}</p>
              </div>
            )}
          </div>
        ))}
        <div className="mt-4 flex items-center justify-between">
          <button className="btn-ghost !py-1.5" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="text-sm text-ink-soft">Page {page + 1} of {lpages}</span>
          <button className="btn-ghost !py-1.5" disabled={page + 1 >= lpages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
