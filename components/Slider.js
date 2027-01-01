"use client";
import { useEffect, useState } from "react";
import { CASES } from "@/lib/site";

export default function Slider() {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const go = (n) => setI((n + CASES.length) % CASES.length);
  useEffect(() => {
    if (hold) return;
    const t = setInterval(() => setI((x) => (x + 1) % CASES.length), 5000);
    return () => clearInterval(t);
  }, [hold]);
  return (
    <div className="card overflow-hidden" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} aria-roledescription="carousel">
      <div className="flex transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)]" style={{ transform: `translateX(-${i * 100}%)` }}>
        {CASES.map((c, n) => (
          <article key={c.t} aria-hidden={n !== i} className="grid min-w-full content-start gap-3.5 p-8 pb-4 md:p-12 md:pb-5">
            <h3 className="font-display text-3xl font-bold tracking-tight">{c.t}</h3>
            <p className="max-w-xl text-lg text-ink-soft">{c.d}</p>
            <div className="w-max max-w-full rounded-xl border border-cream-300 bg-cream-50 px-4 py-3 font-mono text-sm text-accent">{c.q}</div>
          </article>
        ))}
      </div>
      <div className="flex items-center justify-between px-8 pb-7 pt-3 md:px-12">
        <div className="flex gap-2">
          {CASES.map((c, n) => <button key={c.t} aria-label={`Show ${c.t}`} aria-current={n === i} onClick={() => go(n)} className={`h-2.5 rounded-full transition-all duration-300 ${n === i ? "w-9 bg-pine" : "w-2.5 bg-cream-300"}`} />)}
        </div>
        <div className="flex gap-2">
          {[["←", -1, "Previous"], ["→", 1, "Next"]].map(([s, d, l]) => <button key={l} aria-label={l} onClick={() => go(i + d)} className="h-10 w-10 rounded-full border border-cream-300 transition hover:border-pine hover:text-accent">{s}</button>)}
        </div>
      </div>
    </div>
  );
}
