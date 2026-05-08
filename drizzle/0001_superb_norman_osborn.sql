CREATE TABLE "permissions" (
	"slug" text PRIMARY KEY NOT NULL,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"roleSlug" text NOT NULL,
	"permissionSlug" text NOT NULL,
	CONSTRAINT "role_permissions_roleSlug_permissionSlug_pk" PRIMARY KEY("roleSlug","permissionSlug")
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
INSERT INTO "roles" ("slug", "name") VALUES ('member', 'Membro'), ('admin', 'Administrador');
--> statement-breakpoint
INSERT INTO "permissions" ("slug", "description") VALUES
	('user:read', 'Ler dados de usuários'),
	('user:manage', 'Gerenciar usuários');
--> statement-breakpoint
INSERT INTO "role_permissions" ("roleSlug", "permissionSlug") VALUES
	('member', 'user:read'),
	('admin', 'user:read'),
	('admin', 'user:manage');
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "passwordHash" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "roleSlug" text DEFAULT 'member' NOT NULL;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_roleSlug_roles_slug_fk" FOREIGN KEY ("roleSlug") REFERENCES "public"."roles"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permissionSlug_permissions_slug_fk" FOREIGN KEY ("permissionSlug") REFERENCES "public"."permissions"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_roleSlug_roles_slug_fk" FOREIGN KEY ("roleSlug") REFERENCES "public"."roles"("slug") ON DELETE restrict ON UPDATE no action;