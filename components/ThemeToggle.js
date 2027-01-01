"use client";
import { useEffect, useState } from "react";

// Light / dark switch. The icons are swapped with CSS (dark: variants) so the
// server and client render the same markup and there is no hydration mismatch.
export default function ThemeToggle({ className = "" }) {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light mode" : "Dark mode"}
      className={`group relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-cream-300 bg-cream-100 text-ink transition duration-300 hover:-translate-y-0.5 hover:border-pine hover:shadow-lg hover:shadow-pine/20 active:scale-90 ${className}`}
    >
      {/* moon (shown in light mode) */}
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden
        className="absolute transition-all duration-500 group-hover:-rotate-12 dark:-rotate-90 dark:scale-0 dark:opacity-0">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      {/* sun (shown in dark mode) */}
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden
        className="absolute rotate-90 scale-0 text-gold opacity-0 transition-all duration-500 group-hover:rotate-45 dark:rotate-0 dark:scale-100 dark:opacity-100">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
