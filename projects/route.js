import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { session } from "@/lib/auth";

const DB_ERROR = "The database is not reachable. Open Docker Desktop, then run start.bat (or start.sh) again.";

export async function GET() {
  const s = await session();
  if (!s) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  try {
    return NextResponse.json(await prisma.project.findMany({ where: { userId: s.id }, orderBy: { createdAt: "desc" } }));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: DB_ERROR }, { status: 500 });
  }
}

export async function POST(req) {
  const s = await session();
  if (!s) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  try {
    const { name, source } = await req.json();
    return NextResponse.json(await prisma.project.create({ data: { name: String(name).slice(0, 80), source, userId: s.id } }));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: DB_ERROR }, { status: 500 });
  }
}
