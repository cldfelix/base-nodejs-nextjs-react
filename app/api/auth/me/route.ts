import { NextResponse } from "next/server";

import {
  UnauthorizedError,
} from "@/lib/auth/authorize";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { resolveAccessTokenFromIncomingRequest } from "@/lib/auth/request-cookies";

/** GET /api/auth/me — retorna claims públicas derivadas do JWT */
export async function GET(request: Request) {
  const token = resolveAccessTokenFromIncomingRequest(request);
  if (!token) {
    return NextResponse.json(
      { error: "Informe Bearer token ou cookie de sessão." },
      { status: 401 },
    );
  }
  try {
    const { permissions, sub, email, roleSlug } =
      await verifyAccessToken(token);
    return NextResponse.json(
      { sub, email, roleSlug, permissions },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    const msg =
      err instanceof UnauthorizedError ? err.message : "Token inválido.";
    const status =
      err instanceof UnauthorizedError ? err.statusCode : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}
