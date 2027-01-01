import Link from "next/link";
import Logo from "./Logo";

const col = (title, items) => (
  <div>
    <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-ink">{title}</h4>
    {items.map(([l, h]) => (
      <Link
        key={l}
        href={h}
        className="group/link flex items-center gap-1 py-1 text-ink-soft transition-all duration-200 hover:translate-x-1 hover:text-accent"
      >
        <span aria-hidden className="w-0 overflow-hidden opacity-0 transition-all duration-200 group-hover/link:w-3 group-hover/link:opacity-100">›</span>
        {l}
      </Link>
    ))}
  </div>
);

// "Developed by" credit with a hover highlight: glowing pill, shimmering name, growing underline, spinning code icon
function DevCredit() {
  return (
    <span
      tabIndex={0}
      className="dev-credit group relative isolate inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-cream-300 bg-cream-100 py-1.5 pl-1.5 pr-4 text-sm text-ink-soft outline-none transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-xl hover:shadow-pine/25 focus-visible:-translate-y-1 focus-visible:border-accent"
    >
      <span aria-hidden className="absolute -inset-px -z-10 rounded-full bg-gradient-to-r from-accent/0 via-gold/30 to-accent/0 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100" />
      <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-pine-dark font-mono text-[11px] font-bold text-snow transition-transform duration-500 group-hover:rotate-[360deg] group-hover:scale-110">{"</>"}</span>
      <span>
        Developed by{" "}
        <span className="relative inline-block">
          <span className="dev-name font-bold transition-transform duration-300 group-hover:scale-105">Haripriy Darji</span>
          <span aria-hidden className="absolute -bottom-0.5 left-0 h-0.5 w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-accent to-gold transition-transform duration-500 group-hover:scale-x-100" />
        </span>
      </span>
      <span aria-hidden className="text-gold opacity-0 transition-all duration-300 group-hover:animate-beat group-hover:opacity-100">✦</span>
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="relative mt-8 border-t border-cream-300 bg-cream-50">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="sm:col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-ink-soft">
            Understand, search and improve any codebase by asking it questions.
          </p>
        </div>
        {col("Product", [
          ["Features", "/#features"],
          ["How it works", "/#how"],
          ["Use cases", "/#cases"],
        ])}
        {col("Account", [
          ["Log in", "/login"],
          ["Sign up", "/signup"],
          ["Open the assistant", "/app"],
        ])}
        {col("Company", [
          ["About", "/"],
          ["Privacy", "/"],
          ["Contact", "/"],
        ])}
      </div>
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-cream-300 px-6 py-5 text-sm text-ink-soft sm:flex-row">
        <span className="text-center sm:text-left">© 2026 Codebase Assistant. All rights reserved.</span>
        <DevCredit />
      </div>
    </footer>
  );
}
