import SiteShell from "@/components/SiteShell";
import Link from "next/link";
import ChatDemo from "@/components/ChatDemo";
import Demo from "@/components/Demo";
import Slider from "@/components/Slider";
import { FAQ, FEATURES, LANGS, STEPS } from "@/lib/site";

const H2 = "max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-5xl";
const DOTS = "[background-image:radial-gradient(rgb(var(--cream-300))_1px,transparent_1px)] [background-size:26px_26px]";
// Bento layout for the 8 feature cards: 4 wide + 4 narrow = three full rows on large screens
const SPAN = ["lg:col-span-2", "", "", "", "", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2"];
const STEP_TAGS = ["Load", "Ask", "Verify"];
const MODES = ["Chat", "Search", "Find bugs", "Explain", "Generate", "Overview"];
const DEV_QUESTIONS = ["How do I undo a git commit?", "REST vs GraphQL?", "Explain async/await"];

const Eyebrow = ({ children }) => (
  <p className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[.18em] text-accent">
    <span className="h-px w-6 bg-pine" />
    {children}
  </p>
);

function Home() {
  return (
    <>
      {/* ───────── Hero ───────── */}
      <section className="aurora relative overflow-hidden">
        <div aria-hidden className={`pointer-events-none absolute inset-0 ${DOTS} [mask-image:linear-gradient(to_bottom,black,transparent_85%)]`} />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-14 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:pt-24">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-cream-100 px-3.5 py-1.5 text-sm font-semibold text-accent shadow-sm">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-gold" /></span>
              AI assistant for your codebase
            </span>
            <h1 className="mt-6 font-display text-[2.75rem] font-extrabold leading-[1.02] tracking-tight sm:text-7xl">
              Ask your codebase{" "}
              <span className="bg-gradient-to-r from-accent via-emerald-400 to-gold bg-clip-text px-1 text-transparent [background-size:200%_auto] animate-shine">anything.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-ink-soft">
              Upload a ZIP or connect GitHub, then chat with your code, search it by meaning, find bugs and generate new components. A side assistant answers every other programming question.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn px-7 py-3.5 text-base" href="/signup">Create account</Link>
              <Link className="btn-ghost px-7 py-3.5 text-base" href="/app">Open the assistant →</Link>
            </div>
            <dl className="mt-12 grid max-w-xl grid-cols-2 gap-x-8 gap-y-5 border-t border-cream-300 pt-6 sm:grid-cols-4">
              {[["8 tools", "in one place"], ["Cited", "answers with files"], ["2 chats", "code + anything"], [`${LANGS.length}+`, "languages"]].map(([a, b]) => (
                <div key={b}>
                  <dt className="font-display text-2xl font-bold text-accent">{a}</dt>
                  <dd className="text-sm text-ink-soft">{b}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-rise [animation-delay:.15s]">
            <Demo />
            <div className="absolute -bottom-7 -left-3 hidden w-60 animate-float rounded-2xl border border-cream-300 bg-cream-100 p-3.5 shadow-xl shadow-ink/10 sm:block">
              <div className="text-xs text-ink-soft">You asked</div>
              <div className="text-sm font-semibold">Why do sessions never expire?</div>
              <div className="mt-1.5 font-mono text-xs text-accent">→ lib/session.ts</div>
            </div>
            <div className="absolute -right-3 -top-5 hidden animate-float rounded-2xl border border-cream-300 bg-cream-100 px-3.5 py-2.5 shadow-xl shadow-ink/10 [animation-delay:1.5s] sm:block">
              <div className="text-xs text-ink-soft">Dev assistant</div>
              <div className="text-sm font-semibold">How do I undo a git commit?</div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Languages marquee ───────── */}
      <div className="overflow-hidden border-y border-cream-300 bg-cream-50 py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]" aria-label="Supported languages">
        <div className="flex w-max animate-marquee">
          {[...LANGS, ...LANGS].map((l, i) => (
            <span key={i} className="pr-14 font-mono text-sm text-ink-soft">{l}</span>
          ))}
        </div>
      </div>

      {/* ───────── Features (bento) ───────── */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Eyebrow>Features</Eyebrow>
          <h2 className={H2}>Everything you need to understand code</h2>
          <p className="mb-10 mt-4 max-w-lg text-lg text-ink-soft">Eight tools in one place, grounded in your own files.</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <div
                key={f.t}
                className={`card group relative overflow-hidden p-7 transition duration-300 hover:-translate-y-1 hover:border-pine hover:shadow-xl hover:shadow-pine/10 ${SPAN[i] || ""}`}
              >
                <span aria-hidden className="pointer-events-none absolute -bottom-6 -right-2 select-none text-9xl leading-none text-accent/[0.06] transition duration-500 group-hover:scale-110 group-hover:text-accent/10">{f.g}</span>
                <div className="relative">
                  <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-cream-200 text-xl text-accent transition group-hover:bg-pine group-hover:text-snow">{f.g}</div>
                  <h3 className="mb-1.5 text-lg font-bold">{f.t}</h3>
                  <p className="max-w-sm text-ink-soft">{f.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Live chat demo ───────── */}
      <section className="border-y border-cream-300 bg-cream-50 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
          <div>
            <Eyebrow>See it answer</Eyebrow>
            <h2 className={H2}>Ask anything. Get a clear answer.</h2>
            <p className="mt-4 max-w-md text-lg text-ink-soft">
              Questions about your project are answered from your own files, and the file names are shown. Everything else, from git commands to React hooks, goes to the side assistant.
            </p>
            <ul className="mt-6 grid gap-3 text-ink-soft">
              {["Answers come with the files they used", "Simple words and short examples", "Two chats: one for your code, one for anything else"].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pine/10 text-sm text-accent">✓</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <ChatDemo />
        </div>
      </section>

      {/* ───────── Two assistants ───────── */}
      <section className="mx-auto max-w-6xl px-6 pt-24">
        <Eyebrow>Two assistants</Eyebrow>
        <h2 className={H2}>One for your code. One for everything else.</h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <article className="card relative overflow-hidden p-8">
            <span className="rounded-full bg-cream-200 px-3 py-1 font-mono text-xs font-semibold text-accent">Project chat</span>
            <h3 className="mt-4 font-display text-2xl font-bold">Answers from your files</h3>
            <p className="mt-2 max-w-md text-ink-soft">Ask about the project you loaded. Every answer shows which files it used, so you can check it.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {MODES.map((m) => (
                <span key={m} className="rounded-full border border-cream-300 bg-cream-50 px-3.5 py-1 text-sm">{m}</span>
              ))}
            </div>
            <p className="mt-5 font-mono text-sm text-accent">→ middleware.ts · lib/session.ts</p>
          </article>
          <article className="relative overflow-hidden rounded-2xl bg-pine p-8 text-snow">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-snow/10" />
            <div aria-hidden className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full border border-snow/10" />
            <span className="relative rounded-full bg-snow/15 px-3 py-1 font-mono text-xs font-semibold">Dev assistant</span>
            <h3 className="relative mt-4 font-display text-2xl font-bold">Any question, kept separate</h3>
            <p className="relative mt-2 max-w-md text-snow/80">Languages, errors, tools or concepts. It sits beside your project and never mixes with it. Copy any answer with one click.</p>
            <div className="relative mt-5 flex flex-wrap gap-2">
              {DEV_QUESTIONS.map((q) => (
                <span key={q} className="rounded-full bg-snow/10 px-3.5 py-1 text-sm">{q}</span>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section id="how" className="mx-auto max-w-6xl px-6 pt-24">
        <Eyebrow>How it works</Eyebrow>
        <h2 className={H2}>From upload to answer in three steps</h2>
        <p className="mb-10 mt-4 text-lg text-ink-soft">Nothing to install inside your repo.</p>
        <div className="card grid overflow-hidden md:grid-cols-3">
          {STEPS.map((s, n) => (
            <div key={s.t} className="group relative border-b border-cream-300 p-8 transition hover:bg-cream-50 last:border-0 md:border-b-0 md:border-r md:last:border-r-0">
              <div className="mb-5 flex items-center justify-between">
                <span className="font-display text-6xl font-bold leading-none text-accent">{n + 1}</span>
                <span className="rounded-full border border-cream-300 px-3 py-1 font-mono text-xs text-ink-soft transition group-hover:border-pine group-hover:text-accent">{STEP_TAGS[n]}</span>
              </div>
              <h3 className="mb-1.5 text-lg font-bold">{s.t}</h3>
              <p className="text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── Use cases ───────── */}
      <section id="cases" className="mx-auto max-w-6xl px-6 pt-24">
        <Eyebrow>Use cases</Eyebrow>
        <h2 className={H2}>Built for how teams work</h2>
        <p className="mb-10 mt-4 text-lg text-ink-soft">Pick a scenario to see a question you could ask.</p>
        <Slider />
      </section>

      {/* ───────── FAQ ───────── */}
      <section id="faq" className="mx-auto max-w-6xl px-6 pt-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Eyebrow>FAQ</Eyebrow>
            <h2 className={H2}>Questions people ask</h2>
            <p className="mt-4 max-w-sm text-lg text-ink-soft">Short answers about private repos, languages and how your code is used.</p>
            <Link href="/signup" className="btn mt-6">Try it yourself</Link>
          </div>
          <div className="grid gap-3">
            {FAQ.map((f) => (
              <details key={f.q} className="card group p-5 transition open:border-pine open:shadow-lg open:shadow-pine/5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                  {f.q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cream-200 text-lg text-accent transition group-open:rotate-45 group-open:bg-pine group-open:text-snow">+</span>
                </summary>
                <p className="mt-3 text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Final call to action ───────── */}
      <section className="mx-auto my-24 max-w-6xl px-6">
        <div className="relative overflow-hidden rounded-3xl bg-pine px-6 py-20 text-center text-snow">
          <div aria-hidden className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(255,252,244,.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <div aria-hidden className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full border border-snow/10" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full border border-snow/10" />
          <div className="relative">
            <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-[.18em] text-gold">Get started</p>
            <h2 className="mx-auto max-w-xl font-display text-4xl font-bold leading-tight tracking-tight md:text-5xl">Ready to read your code faster?</h2>
            <p className="mb-8 mt-4 text-lg text-snow/80">Create an account and index your first project in a few minutes.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/signup" className="inline-flex rounded-xl bg-snow px-7 py-3.5 font-semibold text-pine-dark shadow-lg shadow-black/20 transition hover:-translate-y-0.5">Sign up</Link>
              <Link href="/login" className="inline-flex rounded-xl border border-snow/40 px-7 py-3.5 font-semibold transition hover:bg-snow/10">Log in</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function Page() {
  return (<SiteShell><Home /></SiteShell>);
}
