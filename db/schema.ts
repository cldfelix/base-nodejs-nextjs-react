import {
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/** Papel aplicado ao usuário; permissões vêm das linhas em `rolePermissions`. */
export const roles = pgTable("roles", {
  slug: text().primaryKey(),
  name: text().notNull(),
});

export const permissions = pgTable("permissions", {
  slug: text().primaryKey(),
  description: text(),
});

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleSlug: text()
      .notNull()
      .references(() => roles.slug, { onDelete: "cascade" }),
    permissionSlug: text()
      .notNull()
      .references(() => permissions.slug, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.roleSlug, t.permissionSlug] })],
);

export const users = pgTable("users", {
  id: uuid().defaultRandom().primaryKey(),
  email: text().notNull().unique(),
  name: text(),
  /** Hash bcrypt (`bcrypt.hash`). String vazia desativa login até configurar senha. */
  passwordHash: text().notNull().default(""),
  roleSlug: text()
    .notNull()
    .default("member")
    .references(() => roles.slug, { onDelete: "restrict" }),
  createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
});
