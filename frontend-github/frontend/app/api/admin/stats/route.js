import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admins only." }, { status: 403 });
  try {
    const day0 = new Date().setHours(0, 0, 0, 0);
    const [users, projects, chats, today, byMode, recent] = await Promise.all([
      prisma.user.count(),
      prisma.project.count(),
      prisma.chatLog.count(),
      prisma.chatLog.count({ where: { createdAt: { gte: new Date(day0) } } }),
      prisma.chatLog.groupBy({ by: ["mode"], _count: true }),
      prisma.chatLog.findMany({ where: { createdAt: { gte: new Date(day0 - 6 * 864e5) } }, select: { createdAt: true } }),
    ]);
    const perDay = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(day0 - (6 - i) * 864e5);
      return { t: d.getTime(), label: d.toLocaleDateString("en", { weekday: "short" }), count: 0 };
    });
    for (const r of recent) { const slot = perDay.find((p) => p.t === new Date(r.createdAt).setHours(0, 0, 0, 0)); if (slot) slot.count++; }
    return NextResponse.json({ totals: { users, projects, chats, today }, byMode: byMode.map((m) => ({ mode: m.mode, count: m._count })), perDay }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not read statistics. Check that the database is running and up to date (run: npx prisma db push)." }, { status: 500 });
  }
}
