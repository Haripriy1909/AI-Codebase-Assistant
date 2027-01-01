"use client";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

export default function AdminLogin() {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!key.trim()) return setErr("Enter the admin key.");
    setBusy(true); setErr("");
    try {
      await axios.post("/api/admin/login", { key });
      window.location.assign("/admin");
    } catch (e2) {
      setErr(e2.response?.data?.error || "Something went wrong. Try again.");
      setBusy(false);
    }
  }
  return (
    <div className="relative grid min-h-dvh place-items-center px-6">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <form onSubmit={submit} className="card animate-rise p-9 shadow-xl shadow-ink/5">
          <h1 className="font-display text-3xl font-bold tracking-tight">Admin access</h1>
          <p className="mb-6 mt-1.5 text-ink-soft">Enter the admin key from <span className="font-mono text-sm">frontend/.env</span> to open the admin panel.</p>
          <label htmlFor="key" className="mb-1.5 block text-sm text-ink-soft">Admin key</label>
          <input id="key" type="password" autoComplete="off" className="input mb-4" value={key} onChange={(e) => setKey(e.target.value)} aria-invalid={!!err} />
          {err && <p role="alert" className="mb-3 text-sm text-red-700 dark:text-red-400">{err}</p>}
          <button className="btn w-full py-3.5" disabled={busy}>{busy ? "Checking…" : "Open admin panel"}</button>
          <p className="mt-5 text-center text-sm text-ink-soft"><Link href="/app" className="font-semibold text-accent underline">Back to the app</Link></p>
        </form>
      </div>
    </div>
  );
}
