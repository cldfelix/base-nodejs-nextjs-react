import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { CookieGet, UnauthorizedError } from "./authorize";
import {
  ForbiddenError,
  assertPermissions,
  resolveAuthTokenFromRequest,
} from "./authorize";
import { PERMISSION_MANAGE_USERS } from "./constants";
import { verifyAccessToken } from "./jwt";

/** Cabeçalho `cookies` dos Route Handlers (Next). Usado também em testes. */
export function cookieGetFromCookies(cookies: {
  get: (key: string) => { value: string } | undefined;
}): CookieGet {
  return (key: string) => cookies.get(key);
}

/**
 * Rotas sob `/api/admin`: exige JWT válido e permissão `user:manage`.
 */
export async function guardAdminApiRoutes(
  request: NextRequest,
): Promise<Response | null> {
  const cookieGet = cookieGetFromCookies(request.cookies);

  const token = resolveAuthTokenFromRequest(request.headers, cookieGet)?.trim();

  if (!token) {
    return NextResponse.json(
      { error: "Token de sessão obrigatório." },
      { status: 401 },
    );
  }

  try {
    const payload = await verifyAccessToken(token);
    assertPermissions(payload.permissions, [PERMISSION_MANAGE_USERS]);
    return null;
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    const unauthorized = err as UnauthorizedError;

    return NextResponse.json(
      { error: unauthorized.message },
      { status: unauthorized.statusCode },
    );
  }
}
