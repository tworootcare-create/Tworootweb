import {
  revokeStaffSessionToken,
  STAFF_SESSION_COOKIE_NAME,
} from "@palmpocket/auth";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const token = parseCookie(cookieHeader, STAFF_SESSION_COOKIE_NAME);
  const secret = process.env.ADMIN_SESSION_JWT_SECRET;

  // Revocation is Redis-backed and degrades to a no-op without Upstash
  // configured (see packages/auth/src/session/sessionRevocation.ts) -- the
  // cookie still gets cleared either way, this just also kills the token
  // server-side so a copy that leaked elsewhere stops working immediately
  // instead of remaining valid for the rest of its 12h lifetime.
  if (token && secret) {
    await revokeStaffSessionToken(token, secret);
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(STAFF_SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

function parseCookie(cookieHeader: string, name: string): string | undefined {
  for (const part of cookieHeader.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return undefined;
}
