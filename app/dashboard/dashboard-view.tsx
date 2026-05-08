import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { ServerSessionClaims } from "@/lib/server/session";

export default function DashboardView({
  session,
}: {
  session: ServerSessionClaims;
}) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-foreground text-balance text-2xl font-semibold md:text-3xl">
          Painel principal
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed md:text-base">
          Sessão ativa derivada do cookie HttpOnly. Os dados foram obtidos depois da
          verificação do JWT na camada servidor.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>O seu contexto</CardTitle>
          <CardDescription>
            Papel atual e permissões devolvidas pelo serviço de autenticação.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 text-sm md:grid-cols-2 md:text-[0.9375rem]">
          <div className="space-y-2 md:col-span-2">
            <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
              Conta
            </p>
            <p>{session.email}</p>
          </div>
          <div className="space-y-2 md:col-span-2">
            <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
              Papel
            </p>
            <RolePill>{session.roleSlug}</RolePill>
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-2 pt-2">
            {session.permissions.map((perm) => (
              <PermChip key={perm}>{perm}</PermChip>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-6 border-t sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
            <Link
              className="text-primary font-semibold underline-offset-4 hover:underline text-xs"
              href="/consultas"
            >
              Consultas · <code className="font-mono text-[inherit]">user:read</code>
            </Link>
            <span aria-hidden className="hidden text-lg sm:inline">
              /
            </span>
            <Link
              className="text-primary font-semibold underline-offset-4 hover:underline text-xs"
              href="/admin"
            >
              Admin · <code className="font-mono text-[inherit]">user:manage</code>
            </Link>
          </div>
          <Link
            className="text-muted-foreground text-sm underline-offset-4 hover:text-foreground hover:underline text-xs"
            href="/forbidden"
          >
            Ver fluxo quando o acesso é recusado
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

function PermChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-muted text-muted-foreground border-border inline-flex items-center rounded-md border px-2 py-1 font-mono text-xs md:text-[0.8rem]">
      {children}
    </span>
  );
}

function RolePill({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-primary text-primary-foreground inline-flex w-fit rounded-md px-3 py-1 text-sm font-semibold">
      {children}
    </span>
  );
}
