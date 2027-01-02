import Link from "next/link";

export default function Logo() {
  return (
    <Link
      href="/"
      aria-label="CodeMind AI home"
      className="group flex items-center gap-3 font-display text-xl font-bold tracking-tight transition-all duration-300"
    >
      <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-emerald-400 to-pine-dark text-snow shadow-lg shadow-pine/30 transition-all duration-300 group-hover:rotate-3 group-hover:scale-110 group-hover:shadow-pine/50">
        <span className="font-mono text-base font-bold">{"</>"}</span>
        <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-snow shadow-[0_0_8px_white]" />
      </span>
      <span className="flex items-baseline gap-1">
        <span className="text-ink">CodeMind</span>
        <span className="bg-gradient-to-r from-accent to-gold bg-clip-text text-transparent">AI</span>
        <span className="text-accent">.</span>
      </span>
    </Link>
  );
}
