import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { session } from "@/lib/auth";
import { adminEmails, keyMatches, signAdmin } from "@/lib/admin";

const fail = (error, status) => NextResponse.json({ error }, { status });
const tries = new Map(); // userId -> { n, t }  (resets when the server restarts)

export async function POST(req) {
  const s = await session();
  if (!s) return fail("Please log in first.", 401);
  const user = await prisma.user.findUnique({ where: { id: s.id }, select: { email: true } });
  if (!user || !adminEmails().includes(user.email.toLowerCase())) return fail("This account is not allowed to open the admin panel.", 403);
  if (!process.env.ADMIN_KEY) return fail("ADMIN_KEY is empty in frontend/.env. Fill it in and restart.", 503);

  const now = Date.now();
  const rec = tries.get(s.id) || { n: 0, t: now };
  if (now - rec.t > 15 * 60e3) { rec.n = 0; rec.t = now; }
  if (rec.n >= 5) return fail("Too many wrong attempts. Try again in 15 minutes.", 429);

  const { key } = await req.json().catch(() => ({}));
  if (!keyMatches(key || "")) { rec.n++; tries.set(s.id, rec); return fail("Wrong admin key.", 401); }
  tries.delete(s.id);

  const res = NextResponse.json({ ok: true });
  res.cookies.set("admin_token", await signAdmin(s.id), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 28800 });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("admin_token");
  return res;
}
