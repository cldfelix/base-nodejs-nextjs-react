import { NextResponse } from "next/server";

import { buildLogoutSessionCookieHeader } from "@/lib/auth/session-cookie";

/** POST `/api/auth/logout` — remove cookie de sessão HttpOnly. */
export function POST() {
  const res = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
  res.headers.append("Set-Cookie", buildLogoutSessionCookieHeader());
  return res;
}
