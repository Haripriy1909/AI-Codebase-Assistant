"use client";
import { useEffect, useRef, useState } from "react";

function CodeBlock({ lang, code }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-snow/10 bg-[#1f1b16] shadow-md">
      <div className="flex items-center justify-between bg-[#2a251e] px-3.5 py-1.5 font-mono text-xs text-snow/60">
        <span>{lang || "code"}</span>
        <button
          onClick={() => { navigator.clipboard?.writeText(code); setOk(true); setTimeout(() => setOk(false), 1500); }}
          className="rounded-md px-2 py-0.5 transition hover:bg-snow/10 hover:text-gold"
        >{ok ? "Copied ✓" : "Copy"}</button>
      </div>
      <pre className="overflow-auto p-3.5 font-mono text-[13px] leading-relaxed text-snow/80"><code>{code}</code></pre>
    </div>
  );
}

function Rich({ text }) {
  return text.split("```").map((p, i) => {
    if (i % 2 === 0)
      return p.trim() ? <p key={i} className="mb-2.5 whitespace-pre-wrap break-words">{p.split(/(`[^`]+`)/).map((s, j) => s.startsWith("`") && s.length > 1 ? <code key={j} className="rounded bg-cream-200 px-1.5 py-0.5 font-mono text-[.88em] text-accent">{s.slice(1, -1)}</code> : s)}</p> : null;
    const [first, ...rest] = p.split("\n");
    return <CodeBlock key={i} lang={first} code={rest.join("\n")} />;
  });
}

const SendIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M5 12l7-7 7 7" /></svg>
);
const StopIcon = () => (<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden><rect x="6" y="6" width="12" height="12" rx="2.5" /></svg>);
const BotIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="4" y="8" width="16" height="11" rx="3" /><path d="M12 4v4M9 13.5h.01M15 13.5h.01" /></svg>
);

export default function ChatPanel({ endpoint, extra = {}, placeholder, empty, suggestions = [], disabled = false, compact = false }) {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(-1);
  const end = useRef(null);
  const box = useRef(null);
  const abort = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs]);
  useEffect(() => () => abort.current?.abort(), []);

  // the input grows with the text (up to ~7 lines) and shrinks back after sending.
  // It is re-measured whenever it is resized or shown (the side assistant mounts while hidden).
  const fit = () => {
    const el = box.current; if (!el) return;
    el.style.height = "auto";
    const h = el.scrollHeight;
    if (h > 0) el.style.height = Math.min(h, 168) + "px"; // 0 means it is hidden right now, keep auto
  };
  useEffect(fit, [input, placeholder, disabled]);
  useEffect(() => {
    const el = box.current; if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  async function send(text) {
    const q = (typeof text === "string" ? text : input).trim();
    if (!q || busy || disabled) return;
    const hist = [...msgs.filter((m) => m.content), { role: "user", content: q }];
    setMsgs([...hist, { role: "assistant", content: "" }]);
    setInput(""); setBusy(true);
    const ctl = new AbortController(); abort.current = ctl;
    const patch = (p) => setMsgs((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, ...p } : x)));
    let acc = "";
    try {
      const res = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal,
        body: JSON.stringify({ ...extra, messages: hist.map(({ role, content }) => ({ role, content })) }),
      });
      if (!res.ok) {
        const body = await res.text();
        let msg = body; try { const j = JSON.parse(body); msg = j.error || j.detail || body; } catch {}
        throw new Error(msg);
      }
      const src = res.headers.get("x-sources");
      const reader = res.body.getReader(), dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        patch({ content: acc, sources: src ? src.split(",").filter(Boolean) : undefined });
      }
    } catch (e) {
      if (e.name === "AbortError") patch({ content: acc ? acc + "\n\n_(stopped)_" : "Stopped." });
      else patch({ content: `Something went wrong: ${e.message || "the request failed."}` });
    }
    setBusy(false);
    box.current?.focus();
  }

  const px = compact ? "px-3.5" : "px-4 sm:px-5";
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={`flex-1 overflow-auto ${px} py-5`}>
        <div className="mx-auto max-w-3xl">
          {!msgs.length && (
            <div className="animate-rise">
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-pine-dark text-snow shadow-lg shadow-pine/30"><BotIcon /></div>
              <p className="max-w-md text-ink-soft">{empty}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {suggestions.map((s) => <button key={s} disabled={disabled} onClick={() => send(s)} className="rounded-full border border-cream-300 bg-cream-100 px-3.5 py-1.5 text-left text-sm transition duration-200 hover:-translate-y-0.5 hover:border-pine hover:text-accent hover:shadow-md disabled:pointer-events-none disabled:opacity-50">{s}</button>)}
              </div>
            </div>
          )}
          {msgs.map((m, i) => {
            const me = m.role === "user";
            const last = i === msgs.length - 1;
            return (
              <div key={i} className={`mb-5 flex animate-pop gap-2.5 ${me ? "flex-row-reverse" : ""}`}>
                <div aria-hidden className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold ${me ? "bg-cream-200 text-ink-soft" : "bg-gradient-to-br from-emerald-400 to-pine-dark text-snow"}`}>{me ? "You" : <BotIcon />}</div>
                <div className={`min-w-0 max-w-[88%] ${me ? "text-right" : ""}`}>
                  <div className={me ? "inline-block rounded-2xl rounded-tr-sm bg-gradient-to-br from-pine to-pine-dark px-4 py-2.5 text-left text-snow shadow-md shadow-pine/20" : "rounded-2xl rounded-tl-sm border border-cream-300 bg-cream-100 px-4 py-3"}>
                    {m.content ? <Rich text={m.content} /> : <div className="flex gap-1.5 py-1.5">{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-dot rounded-full bg-accent" style={{ animationDelay: `${d * 0.15}s` }} />)}</div>}
                  </div>
                  {!me && m.content && !(busy && last) && (
                    <button onClick={() => { navigator.clipboard?.writeText(m.content); setCopied(i); setTimeout(() => setCopied(-1), 1500); }} className="mt-1.5 block text-xs text-ink-soft transition hover:text-accent">{copied === i ? "Copied ✓" : "Copy answer"}</button>
                  )}
                  {m.sources?.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{m.sources.map((s) => <span key={s} className="max-w-full truncate rounded-md border border-cream-300 bg-cream-50 px-2 py-0.5 font-mono text-xs text-accent">{s}</span>)}</div>}
                </div>
              </div>
            );
          })}
          <div ref={end} />
        </div>
      </div>

      {/* ───────── Input ───────── */}
      <div className={`${px} pb-[max(1rem,env(safe-area-inset-bottom))] pt-1`}>
        <div className="mx-auto max-w-3xl">
          {msgs.length > 0 && !busy && (
            <div className="mb-1.5 flex justify-end">
              <button onClick={() => setMsgs([])} className="rounded-md px-2 py-0.5 text-xs text-ink-soft transition hover:bg-cream-200 hover:text-ink">Clear chat</button>
            </div>
          )}
          <div className="group relative rounded-2xl bg-gradient-to-r from-cream-300 via-cream-300 to-cream-300 p-px shadow-lg shadow-ink/5 transition-all duration-300 focus-within:from-emerald-400 focus-within:via-gold focus-within:to-emerald-400 focus-within:shadow-xl focus-within:shadow-pine/20">
            <div className="flex items-end gap-2 rounded-[15px] bg-cream-100 p-2">
              <textarea
                ref={box} rows={1} value={input} disabled={disabled} aria-label="Message"
                placeholder={disabled ? "Add a project to start" : placeholder}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
                className="max-h-[168px] min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] leading-relaxed text-ink outline-none placeholder:text-ink-soft/70 disabled:cursor-not-allowed"
              />
              {busy ? (
                <button onClick={() => abort.current?.abort()} aria-label="Stop generating" title="Stop"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-cream transition hover:scale-105 active:scale-90"><StopIcon /></button>
              ) : (
                <button onClick={() => send()} disabled={disabled || !input.trim()} aria-label="Send message" title="Send (Enter)"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-pine to-pine-dark text-snow shadow-md shadow-pine/30 transition duration-200 hover:scale-105 hover:brightness-110 active:scale-90 disabled:scale-100 disabled:opacity-40 disabled:shadow-none"><SendIcon /></button>
              )}
            </div>
          </div>
          <p className="mt-1.5 hidden text-center text-[11px] text-ink-soft/80 sm:block">Enter to send · Shift + Enter for a new line</p>
        </div>
      </div>
    </div>
  );
}
