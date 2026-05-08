import { cookies } from "next/headers";

import { AUTH_SESSION_COOKIE } from "@/lib/auth/constants";
import { verifyAccessToken } from "@/lib/auth/jwt";

export type ServerSessionClaims = {
  email: string;
  roleSlug: string;
  permissions: string[];
  sub: string;
};

/**
 * Lê JWT do cookie HTTP-only (`session`) e valida claims no runtime Node das rotas.
 */
export async function getServerSession(): Promise<ServerSessionClaims | null> {
  const jar = await cookies();
  const raw = jar.get(AUTH_SESSION_COOKIE)?.value;
  if (!raw || raw.trim() === "") {
    return null;
  }

  try {
    const session = await verifyAccessToken(raw);
    return session;
  } catch {
    return null;
  }
}
