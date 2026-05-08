import { getTableName } from "drizzle-orm";

import {
  permissions,
  rolePermissions,
  roles,
  users,
} from "./schema";

describe("schema", () => {
  it("mantém relacionamentos centrais de RBAC declarados nas tabelas", () => {
    expect(getTableName(users)).toBe("users");

    expect(Object.keys(users)).toEqual(
      expect.arrayContaining([
        "id",
        "email",
        "name",
        "createdAt",
        "passwordHash",
        "roleSlug",
      ]),
    );

    expect(getTableName(roles)).toBe("roles");
    expect(Object.keys(roles)).toEqual(
      expect.arrayContaining(["slug", "name"]),
    );

    expect(getTableName(permissions)).toBe("permissions");
    expect(Object.keys(permissions)).toEqual(
      expect.arrayContaining(["slug", "description"]),
    );

    expect(Object.keys(rolePermissions)).toEqual(
      expect.arrayContaining(["roleSlug", "permissionSlug"]),
    );

    expect(getTableName(rolePermissions)).toBe("role_permissions");
  });
});
