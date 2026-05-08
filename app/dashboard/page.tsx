import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/server/session";

import DashboardView from "./dashboard-view";

export const metadata: Metadata = {
  title: `Painel · base-nodejs-nextjs-react`,
};

export default async function DashboardPage() {
  const session = await getServerSession();
  if (!session) {
    redirect(`/login`);
  }

  return <DashboardView session={session} />;
}
