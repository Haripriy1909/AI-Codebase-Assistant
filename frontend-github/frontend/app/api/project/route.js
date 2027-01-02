import { param } from "@/lib/param";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { session } from "@/lib/auth";

export async function DELETE(req) {
  const s = await session();
  if (!s) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const id = param(req, "/api/projects/", "id");
  if (!id) return NextResponse.json({ error: "Not found." }, { status: 404 });
  await prisma.project.deleteMany({ where: { id, userId: s.id } }); // chunks are removed by cascade
  return NextResponse.json({ ok: true });
}
