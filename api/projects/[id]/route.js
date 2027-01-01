import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { session } from "@/lib/auth";

export async function DELETE(_req, { params }) {
  const s = await session();
  if (!s) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const { id } = await params;
  await prisma.project.deleteMany({ where: { id, userId: s.id } }); // chunks are removed by cascade
  return NextResponse.json({ ok: true });
}
