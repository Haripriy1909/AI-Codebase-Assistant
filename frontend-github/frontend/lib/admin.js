import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { session } from "@/lib/auth";

const secret = () => {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is empty. Fill it in frontend/.env and restart.");
  return new TextEncoder().encode(process.env.AUTH_SECRET);
};
export const adminEmails = () => (process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
export const signAdmin = (sub) => new SignJWT({ adm: true, sub }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("8h").sign(secret());

// Compares hashes so the check takes the same time for any input
export function keyMatches(given) {
  const k = process.env.ADMIN_KEY || "";
  if (!k) return false;
  const h = (s) => createHash("sha256").update(String(s)).digest();
  return timingSafeEqual(h(given), h(k));
}

// Admin = logged-in user whose email is in ADMIN_EMAILS AND who entered the admin key (admin_token cookie)
export async function requireAdmin() {
  try {
    const s = await session();
    const t = (await cookies()).get("admin_token")?.value;
    if (!s || !t) return null;
    const { payload } = await jwtVerify(t, secret());
    if (payload.adm !== true || payload.sub !== s.id) return null;
    const u = await prisma.user.findUnique({ where: { id: s.id }, select: { email: true } });
    return u && adminEmails().includes(u.email.toLowerCase()) ? u : null;
  } catch {
    return null;
  }
}
