"use client";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UserMenu({ user }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  async function logout() {
    await axios.post("/api/auth/logout");
    window.location.href = "/";
  }
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account menu" className="grid h-10 w-10 place-items-center rounded-full bg-pine font-bold text-snow transition hover:bg-pine-dark">{initials}</button>
      {open && (
        <div className="absolute right-0 top-12 z-30 w-64 animate-rise rounded-2xl border border-cream-300 bg-cream-100 p-4 shadow-xl shadow-ink/10">
          <div className="font-display text-lg font-bold">{user.name}</div>
          <div className="truncate text-sm text-ink-soft">{user.email}</div>
          <div className="mt-1 text-xs text-ink-soft">Member since {new Date(user.createdAt).toLocaleDateString()}</div>
          {user.isAdmin && <Link href="/admin" className="mt-3 block text-sm font-semibold text-accent underline">Admin panel</Link>}
          <button onClick={logout} className="btn-ghost mt-4 w-full">Log out</button>
        </div>
      )}
    </div>
  );
}
