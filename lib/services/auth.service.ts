import type { JwtAccessClaims } from "@/lib/auth/types";
import {
  findPermissionSlugsForRoleSlug,
  findUserForCredentialsByEmail,
} from "@/lib/repositories/auth.repository";
import { CredentialsInvalidError } from "@/lib/auth/authorize";
import { signAccessToken } from "@/lib/auth/jwt";
import { verifyPasswordHash } from "@/lib/auth/password";
import { getDb as defaultGetDb } from "../server/database";

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export type DbGetter = () => ReturnType<typeof defaultGetDb>;

/**
 * Fluxo principal de login com email/senha, retornando JWT e perfil público do usuário.
 */
export async function loginWithCredentials(
  emailRaw: string,
  passwordRaw: string,
  options?: { getDbFn?: DbGetter },
): Promise<{
  accessToken: string;
  user: {
    id: string;
    email: string;
    roleSlug: string;
    permissions: string[];
    claims: JwtAccessClaims;
  };
}> {
  const email = normalizeEmail(emailRaw);
  const password = passwordRaw;

  if (!email || !password) {
    throw new CredentialsInvalidError();
  }

  const getDbResolved = options?.getDbFn ?? defaultGetDb;
  const db = getDbResolved();

  const user = await findUserForCredentialsByEmail(db, email);
  if (!user || !user.passwordHash || user.passwordHash.length < 10) {
    throw new CredentialsInvalidError();
  }

  const verified = await verifyPasswordHash(password, user.passwordHash);
  if (!verified) {
    throw new CredentialsInvalidError();
  }

  const permissionsList = await findPermissionSlugsForRoleSlug(
    db,
    user.roleSlug,
  );

  const claims: JwtAccessClaims = {
    email: user.email,
    roleSlug: user.roleSlug,
    permissions: permissionsList,
  };

  const accessToken = await signAccessToken(user.id, claims);

  return {
    accessToken,
    user: {
      id: user.id,
      email: user.email,
      roleSlug: user.roleSlug,
      permissions: permissionsList,
      claims,
    },
  };
}
