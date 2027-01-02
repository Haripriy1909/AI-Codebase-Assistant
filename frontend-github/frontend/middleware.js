import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return new NextResponse("AUTH_SECRET is empty. Fill it in frontend/.env and restart npm run dev.", { status: 500 });
  const key = new TextEncoder().encode(secret);
  const { pathname } = req.nextUrl;
  try {
    await jwtVerify(req.cookies.get("token")?.value, key);
  } catch {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  // /admin needs the extra admin key (admin_token cookie); /admin/login is the page that asks for it
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    try {
      const { payload } = await jwtVerify(req.cookies.get("admin_token")?.value, key);
      if (payload.adm !== true) throw new Error("not admin");
    } catch {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
  }
  return NextResponse.next();
}
export const config = { matcher: ["/app/:path*", "/admin/:path*"] };
