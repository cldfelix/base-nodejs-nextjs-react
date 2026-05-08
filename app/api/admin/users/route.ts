import { NextResponse } from "next/server";

import {
  ForbiddenError,
  UnauthorizedError,
  assertPermissions,
} from "@/lib/auth/authorize";
import { PERMISSION_MANAGE_USERS } from "@/lib/auth/constants";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { resolveAccessTokenFromIncomingRequest } from "@/lib/auth/request-cookies";

/** GET `/api/admin/users` — exemplo protegido por JWT + permissão `user:manage`. */
export async function GET(request: Request) {
  const raw = resolveAccessTokenFromIncomingRequest(request);

  try {
    if (!raw) {
      throw new UnauthorizedError("JWT ausente no recurso.");
    }
    const session = await verifyAccessToken(raw);
    assertPermissions(session.permissions, [PERMISSION_MANAGE_USERS]);
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const unauthorized = err as UnauthorizedError;

    return NextResponse.json(
      { error: unauthorized.message },
      { status: unauthorized.statusCode },
    );
  }

  return NextResponse.json(
    {
      meta: {
        resource: "/api/admin/users",
        hint: 'Substituir pela consulta Drizzle quando houver modelo de páginamento.',
      },
      users: [],
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
