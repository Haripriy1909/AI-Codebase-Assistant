"use client";
import { useEffect, useState } from "react";

const SCRIPT = [
  { k: "Your project", q: "Where is authentication handled?", a: "Login is checked in middleware.ts, credentials are verified in app/api/auth/route.ts, and lib/session.ts reads the cookie.", s: ["middleware.ts", "lib/session.ts"] },
  { k: "Your project", q: "Why might sessions never expire?", a: "lib/session.ts returns expires: null, so the cookie has no end date. Set an expiry when you create it.", s: ["lib/session.ts"] },
  { k: "Dev assistant", q: "How do I debounce an input in React?", a: "Keep the typed value in state, then update a second value after a short setTimeout inside useEffect, and clear the timer on each change.", s: [] },
];

export default function ChatDemo() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const cur = SCRIPT[i];
  useEffect(() => {
    const total = cur.q.length + cur.a.length;
    const t = setTimeout(() => { if (n < total) setN(n + 1); else { setI((i + 1) % SCRIPT.length); setN(0); } }, n < total ? (n < cur.q.length ? 40 : 16) : 3200);
    return () => clearTimeout(t);
  }, [i, n, cur]);
  const q = cur.q.slice(0, n), a = n > cur.q.length ? cur.a.slice(0, n - cur.q.length) : "";
  const done = n >= cur.q.length + cur.a.length;
  return (
    <div className="rounded-3xl bg-pine p-5 text-snow shadow-2xl shadow-pine/30 md:p-7" aria-hidden>
      <div className="mb-4 flex items-center justify-between text-xs text-snow/80"><span className="rounded-full bg-snow/15 px-3 py-1">{cur.k}</span><span className="font-mono">live demo</span></div>
      <div className="min-h-[270px]">
        <div className="mb-4 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-snow px-4 py-2.5 text-night">{q}{n <= cur.q.length && <span className="animate-caret">|</span>}</div>
        {n > cur.q.length && (
          <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-snow/10 px-4 py-3 leading-relaxed">{a}{!done && <span className="animate-caret">|</span>}
            {done && cur.s.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{cur.s.map((x) => <span key={x} className="rounded-md bg-snow/15 px-2 py-0.5 font-mono text-xs text-gold">{x}</span>)}</div>}
          </div>
        )}
      </div>
      <div className="flex gap-1.5">{SCRIPT.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all duration-500 ${k === i ? "w-8 bg-gold" : "w-1.5 bg-snow/30"}`} />)}</div>
    </div>
  );
}
