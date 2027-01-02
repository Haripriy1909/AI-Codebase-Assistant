import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const key = () => {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is empty. Fill it in frontend/.env and restart.");
  return new TextEncoder().encode(process.env.AUTH_SECRET);
};
export const sign = (sub) => new SignJWT({ sub }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(key());

export async function session() {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;
  try { return { id: (await jwtVerify(token, key())).payload.sub, token }; } catch { return null; }
}
export async function setCookie(token) {
  (await cookies()).set("token", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 604800 });
}
