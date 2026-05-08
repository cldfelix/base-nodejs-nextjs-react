import { cookies, headers } from "next/headers";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import {
  ForbiddenError,
  assertPermissions,
} from "@/lib/auth/authorize";
import { PERMISSION_MANAGE_USERS } from "@/lib/auth/constants";

import { stringifyCookieStore } from "@/lib/server/cookie-string";
import { resolveRequestOrigin } from "@/lib/server/resolve-request-origin";
import { getServerSession } from "@/lib/server/session";

import AdminView from "./admin-view";

export const metadata: Metadata = {
  title: `Administrador · base-nodejs-nextjs-react`,
};

export default async function AdminPage() {
  const session = await getServerSession();
  if (!session) {
    redirect(`/login`);
  }

  try {
    assertPermissions(session.permissions, [PERMISSION_MANAGE_USERS]);
  } catch (err) {
    if (err instanceof ForbiddenError) {
      redirect(`/forbidden?from=admin`);
    }

    throw err;
  }

  const origin = resolveRequestOrigin(await headers());
  const jar = await cookies();
  const cookieHeaderVal = stringifyCookieStore(jar.getAll());

  const res = await fetch(`${origin}/api/admin/users`, {
    headers: { cookie: cookieHeaderVal },
    cache: `no-store`,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg =
      typeof (body as { error?: unknown }).error === `string`
        ? (body as { error: string }).error
        : `HTTP ${String(res.status)}`;

    return <AdminView payload={null} session={session} errorHint={msg} />;
  }

  let payloadUnknown: unknown;
  try {
    payloadUnknown = await res.json();
  } catch {
    payloadUnknown = { parseError: `JSON incompleível` };
  }

  return <AdminView payload={payloadUnknown} session={session} errorHint={null} />;
}
