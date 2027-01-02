import { param } from "@/lib/param";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sign, setCookie, session } from "@/lib/auth";
import { adminEmails } from "@/lib/admin";

const fail = (error, status) => NextResponse.json({ error }, { status });

export async function POST(req) {
  const action = param(req, "/api/auth/", "action");
  if (action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete("token");
    return res;
  }
  if (action !== "login" && action !== "signup") return fail("Not found.", 404);
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8) return fail("Enter a valid email and a password of at least 8 characters.", 400);
    let user;
    if (action === "signup") {
      if (!name) return fail("Enter your name.", 400);
      if (await prisma.user.findUnique({ where: { email } })) return fail("An account with this email already exists.", 409);
      user = await prisma.user.create({ data: { name, email, password: await bcrypt.hash(password, 10) } });
    } else {
      user = await prisma.user.findUnique({ where: { email } });
      if (!user || !(await bcrypt.compare(password, user.password))) return fail("Incorrect email or password.", 401);
    }
    await setCookie(await sign(user.id));
    return NextResponse.json({ id: user.id, name: user.name });
  } catch (e) {
    console.error(e);
    return fail("Server error. Check that the database is running and that DATABASE_URL and AUTH_SECRET are set in frontend/.env.", 500);
  }
}

export async function GET() {
  try {
    const s = await session();
    if (!s) return NextResponse.json({ user: null });
    const user = await prisma.user.findUnique({ where: { id: s.id }, select: { name: true, email: true, createdAt: true } });
    return NextResponse.json({ user: user && { ...user, isAdmin: adminEmails().includes(user.email.toLowerCase()) } });
  } catch {
    return NextResponse.json({ user: null });
  }
}
