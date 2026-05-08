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

export default function ConsultasView({
  session,
}: {
  session: ServerSessionClaims;
}) {
  const podeGerir = session.permissions.includes(`user:manage`);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-12">
      <header className="space-y-3">
        <p className="text-muted-foreground text-xs font-semibold uppercase tracking-[0.2em]">
          Operações apenas leitura
        </p>
        <h1 className="font-heading text-balance text-3xl font-semibold leading-tight">
          Centro de relatórios
        </h1>
        <p className="text-muted-foreground max-w-3xl leading-relaxed text-[0.95rem]">
          Esta área está protegida por{" "}
          <code className="bg-muted text-foreground rounded-md px-2 py-0.5 font-mono text-sm">
            user:read
          </code>
          . O papel administrativo também inclui permissões extras como{" "}
          <code className="font-mono text-sm">user:manage</code> quando atribuído na base de dados.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Indicadores de referência</CardTitle>
          <CardDescription>Valores fictícios para KPIs apenas leitura.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Kpi rótulo="Contratos sob revisão" valor="12" tom="growth" rodapé="prioridade" />
          <Kpi rótulo="Alertas SLA" valor={`3 casos\u00a0< 48\u00a0h`} tom="warning" rodapé="financeiro / ops" />
          <Kpi rótulo="Onboarding em curso" valor="7" tom="muted" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Permissões desta sessão</CardTitle>
          <CardDescription>
            Lista devolvida após JWT — sem informação persistente ao cliente para além das flags abaixo.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 text-sm">
          <dl className="grid gap-1">
            <dt className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">Papel</dt>
            <dd className="font-mono text-base">{session.roleSlug}</dd>
          </dl>
          <div>
            <p className="text-muted-foreground mb-2 text-xs font-semibold uppercase tracking-wide">
              Permissões
            </p>
            <ul className="flex flex-wrap gap-2">
              {session.permissions.map((p) => (
                <li
                  key={`${session.sub}:${p}`}
                  className="border-border bg-muted/50 rounded-md border px-2 py-1 font-mono text-xs"
                >
                  {p}
                </li>
              ))}
              {session.permissions.length === 0 ? (
                <li className="text-muted-foreground text-xs italic">Nenhuma permissão listada.</li>
              ) : null}
            </ul>
          </div>
          <p className="text-muted-foreground border-border border-t pt-4 text-[0.8rem]" role="note">
            {podeGerir ? (
              <>
                Esta sessão permite operações sob{" "}
                <strong className="text-foreground">user:manage</strong>. Avance apenas após políticas internas
                aprovadas pelo controlo do produto ou compliance.
              </>
            ) : (
              <>
                Sem <strong className="text-foreground">user:manage</strong>, apenas leituras e relatórios
                semelhantes permanecem acessíveis.
              </>
            )}
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 border-t sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/dashboard"
            className="text-muted-foreground text-sm underline-offset-4 hover:text-foreground hover:underline"
          >
            ← Voltar ao painel
          </Link>
          {podeGerir ? (
            <Link href="/admin" className="text-primary text-sm font-medium underline-offset-4 hover:underline">
              Abrir zona <span className="font-mono">user:manage</span>
            </Link>
          ) : (
            <span className="text-muted-foreground text-xs">
              A gestão de utilizadores aparece apenas com <span className="font-mono">user:manage</span>.
            </span>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

function Kpi({
  rótulo,
  valor,
  tom,
  rodapé,
}: {
  rótulo: string;
  valor: string;
  tom: "growth" | "warning" | "muted";
  rodapé?: string;
}) {
  const tonal =
    tom === `growth`
      ? `text-success`
      : tom === `warning`
        ? `text-warning`
        : `text-muted-foreground`;

  return (
    <div className="border-border rounded-xl border bg-card/60 p-4 shadow-sm">
      <p className="text-muted-foreground text-xs leading-snug">{rótulo}</p>
      <p className={`font-heading mt-3 text-2xl font-semibold tabular-nums ${tonal}`}>{valor}</p>
      {rodapé ? <p className="text-muted-foreground mt-2 text-[0.7rem]">{rodapé}</p> : null}
    </div>
  );
}
