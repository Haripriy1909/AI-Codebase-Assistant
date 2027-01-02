"use client";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AuthForm({ mode }) {
  
  const router = useRouter();

  const signup = mode === "signup";

  const [v, setV] = useState({ name: "", email: "", password: "" });

  const [err, setErr] = useState({});

  const [busy, setBusy] = useState(false);


  async function submit(e) {

    e.preventDefault();

    const x = {};

    if (signup && !v.name.trim()) x.name = "Enter your name.";

    if (!/^\S+@\S+\.\S+$/.test(v.email)) x.email = "Enter a valid email address.";

    if (v.password.length < 8) x.password = "Use at least 8 characters.";

    setErr(x);

    if (Object.keys(x).length) return;

    setBusy(true);

    try {
      await axios.post(`/api/auth/${mode}`, v);
      window.location.assign("/app"); // full load: a prefetched redirect to /login must not be reused
    } catch (e2) {
      setErr({ form: e2.response?.data?.error || "Something went wrong. Try again." });
      setBusy(false);
    }
  }
  const field = (k, label, type = "text") => (
    <div className="mb-4 grid gap-1.5">
      <label htmlFor={k} className="text-sm text-ink-soft">{label}</label>
      <input id={k} type={type} className="input" value={v[k]} aria-invalid={!!err[k]} autoComplete={k === "password" ? (signup ? "new-password" : "current-password") : k} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
      {err[k] && <span className="text-sm text-red-700 dark:text-red-400">{err[k]}</span>}
    </div>
  );
  return (
    <form onSubmit={submit} noValidate className="card animate-rise p-9 shadow-xl shadow-ink/5">
      <h1 className="font-display text-3xl font-bold tracking-tight">{signup ? "Create your account" : "Welcome back"}</h1>
      <p className="mb-6 mt-1.5 text-ink-soft">{signup ? "Start asking questions about your code." : "Log in to continue to your projects."}</p>
      {signup && field("name", "Full name")}
      {field("email", "Email", "email")}
      {field("password", "Password", "password")}
      {err.form && <p className="mb-3 text-sm text-red-700 dark:text-red-400" role="alert">{err.form}</p>}
      <button className="btn w-full py-3.5" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Log in"}</button>
      <p className="mt-5 text-center text-sm text-ink-soft">{signup ? "Already have an account? " : "New here? "}<Link className="font-semibold text-accent underline" href={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Create an account"}</Link></p>
    </form>
  );
}
