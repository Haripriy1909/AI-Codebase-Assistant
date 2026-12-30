"use client";
import axios from "axios";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import ProfileCard from "./ProfileCard";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";
import { LINKS } from "@/lib/site";

const IDS = LINKS.map(([, h]) => h.split("#")[1]);
const Arrow = () => <span aria-hidden className="inline-block transition-transform group-hover:translate-x-0.5">→</span>;

async function logout() {
  await axios.post("/api/auth/logout");
  window.location.href = "/";
}

// user === undefined: still checking the login, null: logged out, object: logged in
function AuthArea({ user, mobile, close }) {
  if (user === undefined) return <div aria-hidden className="h-10 w-44 animate-pulse rounded-xl bg-cream-200" />;
  if (user && mobile) {
    return (
      <div className="w-full">
        <ProfileCard user={user} />
        <div className="mt-3 grid gap-2">
          <Link href="/app" onClick={close} className="btn group">Open workspace <Arrow /></Link>
          {user.isAdmin && <Link href="/admin" onClick={close} className="btn-ghost">Admin panel</Link>}
          <button onClick={logout} className="btn-ghost">Log out</button>
        </div>
      </div>
    );
  }
  if (user) return (<><Link href="/app" className="btn group !py-2">Open workspace <Arrow /></Link><UserMenu user={user} /></>);
  return (
    <div className={mobile ? "grid w-full gap-2" : "flex items-center gap-2.5"}>
      <Link href="/login" onClick={close} className="btn-ghost !py-2">Log in</Link>
      <Link href="/signup" onClick={close} className="btn group !py-2">Get started <Arrow /></Link>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(undefined);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => { axios.get("/api/auth/me").then((r) => setUser(r.data.user)).catch(() => setUser(null)); }, [pathname]);
  useEffect(() => { setOpen(false); }, [pathname]);

  // shadow + blur after scrolling, and clear the highlighted link back at the top
  useEffect(() => {
    const on = () => { setScrolled(window.scrollY > 8); if (window.scrollY < 200) setActive(""); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // highlight the link of the section you are reading (home page only)
  useEffect(() => {
    if (pathname !== "/") return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: "-40% 0px -55% 0px" });
    IDS.map((id) => document.getElementById(id)).filter(Boolean).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);

  const solid = scrolled || open;
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
      <div className={`mx-auto max-w-6xl rounded-2xl border transition-all duration-300 ${solid ? "border-cream-300 bg-cream/80 shadow-lg shadow-ink/10 backdrop-blur-xl" : "border-transparent bg-transparent"}`}>
        <div className="flex items-center gap-4 px-4 py-2.5">
          <Logo />
          <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
            {LINKS.map(([label, href]) => {
              const on = active === href.split("#")[1];
              return (
                <Link key={href} href={href} aria-current={on ? "location" : undefined}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${on ? "bg-pine/10 text-accent" : "text-ink-soft hover:bg-cream-200 hover:text-ink"}`}>
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto hidden items-center gap-2.5 md:flex"><ThemeToggle /><AuthArea user={user} /></div>
          <div className="ml-auto flex items-center gap-2 md:hidden"><ThemeToggle /><button className="btn-ghost !h-10 !w-10 !p-0 text-lg" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "✕" : "☰"}</button></div>
        </div>

        {/* mobile sheet */}
        <div className={`grid overflow-hidden transition-all duration-300 md:hidden ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
          <div className="min-h-0 overflow-hidden">
            <div className="border-t border-cream-300 px-3 pb-4 pt-3">
              <nav aria-label="Mobile" className="grid gap-1">
                {LINKS.map(([label, href]) => (
                  <Link key={href} href={href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 font-medium text-ink-soft transition hover:bg-cream-200 hover:text-ink">{label}</Link>
                ))}
              </nav>
              <div className="mt-3 flex items-center border-t border-cream-300 pt-3"><AuthArea user={user} mobile close={() => setOpen(false)} /></div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}