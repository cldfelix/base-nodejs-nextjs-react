import jwtPkg from "jsonwebtoken";

import type {
  JwtPayload as StandardClaims,
  SignOptions,
} from "jsonwebtoken";

import { UnauthorizedError } from "./authorize";
import type { JwtAccessClaims } from "./types";

type JwtUserPayload = JwtAccessClaims &
  StandardClaims & {
    permissions?: unknown;
    roleSlug?: string;
    email?: string;
  };

function getJwtSecret(): string {
  const raw = process.env.JWT_SECRET;
  if (!raw || raw.length < 32) {
    throw new Error(
      "JWT_SECRET deve ter pelo menos 32 caracteres — defina em `.env.local` (veja `.env.example`).",
    );
  }
  return raw;
}

export function getJwtExpiry(): string {
  const trimmed = process.env.JWT_EXPIRES_IN?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : `24h`;
}

export async function signAccessToken(userId: string, claims: JwtAccessClaims) {
  const signOpts: SignOptions = {
    algorithm: `HS256`,
    subject: userId,
    expiresIn: getJwtExpiry() as SignOptions[`expiresIn`],
  };

  return jwtPkg.sign(
    {
      email: claims.email,
      roleSlug: claims.roleSlug,
      permissions: claims.permissions,
    },
    getJwtSecret(),
    signOpts,
  );
}

export async function verifyAccessToken(
  token: string,
): Promise<{ sub: string } & JwtAccessClaims> {
  let decoded: JwtUserPayload;

  try {
    decoded = jwtPkg.verify(token, getJwtSecret(), {
      algorithms: [`HS256`],
    }) as JwtUserPayload;
  } catch {
    throw new UnauthorizedError("Token JWT inválido ou expirado.");
  }

  const sub = decoded.sub;
  const { email, roleSlug } = decoded;
  const permissionRaw = decoded.permissions;

  const permissions =
    Array.isArray(permissionRaw) &&
    permissionRaw.every((perm): perm is string => typeof perm === `string`)
      ? permissionRaw
      : undefined;

  if (
    typeof sub !== `string` ||
    typeof email !== `string` ||
    typeof roleSlug !== `string` ||
    !permissions
  ) {
    throw new UnauthorizedError("Token JWT com claims incompletos.");
  }

  return {
    sub,
    email,
    roleSlug,
    permissions,
  };
}
