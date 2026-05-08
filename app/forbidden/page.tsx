import Link from "next/link";
import type { Metadata } from "next";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: `Sem permissões · base-nodejs-nextjs-react`,
};

type Props = {
  searchParams?: Promise<{ from?: string }>;
};

export default async function ForbiddenPage({ searchParams }: Props) {
  const qs = (await searchParams) ?? {};

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-8 px-4 py-16">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">403 — acesso recusado</CardTitle>
          <CardDescription>
            A conta está autenticada, mas falta permissão obrigatória para este recurso.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTitle>Fluxo esperado para demonstração RBAC</AlertTitle>
            <AlertDescription>
              Utilize um papel com permissões suficientes (por exemplo um administrador criado pela migração
              Drizzle) ou navegue apenas para vistas que combinam as permissões atuais.
            </AlertDescription>
          </Alert>
          {typeof qs?.from === `string` ? (
            <p className="text-muted-foreground text-center text-[0.8rem]" role="status">
              Recurso alvo relatado pela app:{" "}
              <code className="font-mono text-foreground">{qs.from}</code>
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: `outline` }),
              `inline-flex min-h-11 w-full items-center justify-center sm:w-auto`,
            )}
          >
            Painel principal
          </Link>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: `ghost` }),
              `inline-flex min-h-11 w-full items-center justify-center sm:w-auto`,
            )}
          >
            Trocar de conta
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
