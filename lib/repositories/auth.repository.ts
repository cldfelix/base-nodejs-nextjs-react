import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "@/db/schema";

const { permissions, rolePermissions, users } = schema;

export type AuthDb = NodePgDatabase<typeof schema>;

export type CredentialsUserRow = {
  id: string;
  email: string;
  passwordHash: string;
  roleSlug: string;
};

export async function findUserForCredentialsByEmail(
  db: AuthDb,
  email: string,
): Promise<CredentialsUserRow | undefined> {
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      passwordHash: users.passwordHash,
      roleSlug: users.roleSlug,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  return rows[0];
}

export async function findPermissionSlugsForRoleSlug(
  db: AuthDb,
  roleSlug: string,
): Promise<string[]> {
  const permRows = await db
    .select({ slug: permissions.slug })
    .from(rolePermissions)
    .innerJoin(
      permissions,
      eq(rolePermissions.permissionSlug, permissions.slug),
    )
    .where(eq(rolePermissions.roleSlug, roleSlug));

  return [...new Set(permRows.map((r) => r.slug))];
}
