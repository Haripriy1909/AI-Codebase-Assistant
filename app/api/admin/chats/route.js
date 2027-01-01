import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";
const PAGE = 20;

export async function GET(req) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admins only." }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const q = sp.get("q") || "", kind = sp.get("kind") || "", page = Math.max(0, +(sp.get("page") || 0));
  const has = (f) => ({ [f]: { contains: q, mode: "insensitive" } });
  const where = {
    ...(kind ? { kind } : {}),
    ...(q ? { OR: [has("question"), has("answer"), { user: { email: { contains: q, mode: "insensitive" } } }] } : {}),
  };
  try {
    const [rows, total] = await Promise.all([
      prisma.chatLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: page * PAGE, take: PAGE, include: { user: { select: { name: true, email: true } } } }),
      prisma.chatLog.count({ where }),
    ]);
    return NextResponse.json({ rows, total, pageSize: PAGE }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not read chats from the database. Check that it is running and up to date (run: npx prisma db push)." }, { status: 500 });
  }
}
