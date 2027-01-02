import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { adminEmails, requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";
const PAGE = 20;

export async function GET(req) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admins only." }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") || "").trim();
  const page = Math.max(0, +(sp.get("page") || 0));
  const where = q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {};
  try {
    const [rows, total] = await Promise.all([
      prisma.user.findMany({
        where, orderBy: { createdAt: "desc" }, skip: page * PAGE, take: PAGE,
        select: { id: true, name: true, email: true, createdAt: true, _count: { select: { projects: true, chatLogs: true } } },
      }),
      prisma.user.count({ where }),
    ]);
    const last = rows.length ? await prisma.chatLog.groupBy({ by: ["userId"], where: { userId: { in: rows.map((r) => r.id) } }, _max: { createdAt: true } }) : [];
    const lastMap = Object.fromEntries(last.map((l) => [l.userId, l._max.createdAt]));
    const admins = adminEmails();
    return NextResponse.json(
      { total, pageSize: PAGE, rows: rows.map((r) => ({ ...r, lastActive: lastMap[r.id] || null, isAdmin: admins.includes(r.email.toLowerCase()) })) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not read users from the database. Check that it is running and up to date (run: npx prisma db push)." }, { status: 500 });
  }
}
