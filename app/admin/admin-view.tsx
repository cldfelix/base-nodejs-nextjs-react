import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { ServerSessionClaims } from "@/lib/server/session";

type AdminPayload = {
  meta?: Record<string, unknown>;
  users?: unknown[];
};

export default function AdminView({
  session,
  payload,
  errorHint,
}: {
  session: ServerSessionClaims;
  errorHint: string | null;
  payload: unknown;
}) {
  const parsed = payload as AdminPayload | null;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-12">
      <header className="flex flex-col gap-3 border-border border-b pb-8">
        <p className="text-muted-foreground text-xs uppercase tracking-[0.08em]">
          Administração
        </p>
        <h1 className="font-heading text-foreground text-balance text-2xl leading-tight font-semibold md:text-3xl">
          Gestão com permissões elevadas
        </h1>
        <p className="text-muted-foreground max-w-xl text-sm leading-relaxed md:text-[0.95rem]">
          Requer{" "}
          <code className="bg-muted px-2 py-[0.1rem] font-mono text-foreground">{`'user:manage'`}</code> na
          matriz RBAC · sessão atual:{" "}
          <span className="text-foreground font-medium">{session.email}</span>
        </p>
      </header>

      {errorHint ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao chamar `/api/admin/users`</AlertTitle>
          <AlertDescription className="whitespace-pre-wrap">
            {errorHint}
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Ligação à API concedida</CardTitle>
              <CardDescription>
                JSON devolvido pelo handler protegido (lista vazia enquanto o modelo aplicacional não existir).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <pre className="bg-muted overflow-x-auto rounded-lg p-6 text-[0.7rem] leading-relaxed lg:text-[0.8rem]" tabIndex={0}>
                {JSON.stringify(parsed, null, 2)}
              </pre>
              <footer className="text-muted-foreground text-xs italic">
                Inclua Drizzle quando tiver relatórios reais sobre utilizadores.
              </footer>
            </CardContent>
          </Card>

          <p className="text-muted-foreground text-center text-[0.8rem]">
            Comparar sem permissões especiais ·{" "}
            <Link
              href="/consultas"
              className="text-primary underline-offset-4 hover:underline cursor-pointer focus-visible:text-foreground"
            >
              consultas <code className="font-mono text-[inherit]">user:read</code>
            </Link>
            .
          </p>
        </>
      )}
    </div>
  );
}
