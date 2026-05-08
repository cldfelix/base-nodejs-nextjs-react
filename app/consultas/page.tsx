import type { Metadata } from "next";
import { redirect } from "next/navigation";

import {
  ForbiddenError,
  assertPermissions,
} from "@/lib/auth/authorize";

import { PERMISSION_READ_USERS } from "@/lib/auth/constants";

import { getServerSession } from "@/lib/server/session";

import ConsultasView from "./consultas-view";

export const metadata: Metadata = {
  title: `Consultas (user:read) · base-nodejs-nextjs-react`,
};

export default async function ConsultasPage() {
  const session = await getServerSession();
  if (!session) {
    redirect(`/login`);
  }

  try {
    assertPermissions(session.permissions, [PERMISSION_READ_USERS]);
  } catch (err) {
    if (err instanceof ForbiddenError) {
      redirect(`/forbidden?from=consultas`);
    }

    throw err;
  }

  return <ConsultasView session={session} />;
}
