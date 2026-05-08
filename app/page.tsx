import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Building2, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="flex min-h-[60dvh] flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-14">
        <header className="flex flex-col gap-3">
          <p className="text-muted-foreground text-xs font-semibold uppercase tracking-widest">
            Design system
          </p>
          <h1 className="font-heading text-balance text-3xl leading-tight font-semibold md:text-4xl">
            Confiança e clareza para produtos de negócio
          </h1>
          <p className="text-muted-foreground max-w-xl text-pretty leading-relaxed">
            Paleta corporativa azul-neutra, tipografia Geist e componentes shadcn
            (Base UI): base para dashboards, onboarding e fluxos financeiros ou
            B2B.
          </p>
        </header>

        <section
          aria-label="Amostra semântica de cores"
          className="flex flex-wrap gap-2 font-mono text-xs"
        >
          <SampleChip bg="bg-primary text-primary-foreground" label="primary" />
          <SampleChip bg="bg-secondary text-secondary-foreground" label="secondary" />
          <SampleChip bg="bg-muted text-muted-foreground" label="muted" />
          <SampleChip bg="bg-success text-success-foreground" label="success" />
          <SampleChip bg="bg-warning text-warning-foreground" label="warning" />
          <SampleChip bg="bg-info text-info-foreground" label="info" />
        </section>

        <Card>
          <CardHeader>
            <div className="flex items-start gap-3">
              <div className="bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-lg">
                <Building2 aria-hidden className="size-5" />
              </div>
              <div className="min-w-0">
                <CardTitle>Área de operações</CardTitle>
                <CardDescription>
                  Cards e tipografia hierárquicos para relatórios, filas de
                  aprovação e indicadores-chave.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Alert>
              <ShieldCheck />
              <AlertTitle>Risco e compliance</AlertTitle>
              <AlertDescription>
                Tokens de estado (sucesso, aviso, info) combinam com o primário B2B
                para KPIs e alertas operativos sem poluir a interface.
              </AlertDescription>
            </Alert>
            <div className="grid gap-2 sm:grid-cols-2">
              <Stat label="Liquidez" value="↑ 12,4%" variant="success" />
              <Stat label="Exposição" value="Dentro do limite" variant="info" />
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap gap-2">
            <Button type="button">Ação principal</Button>
            <Button type="button" variant="outline">
              Secundário
            </Button>
          </CardFooter>
        </Card>

        <Card className="border-primary/35">
          <CardHeader>
            <CardTitle>Demonstração JWT + RBAC</CardTitle>
            <CardDescription>
              Cada vista abaixo aplica regras no servidor conforme papel e permissões
              registados na migração (ex.:{" "}
              <code className="font-mono">{`'user:read'`}</code> vs{" "}
              <code className="font-mono">{`'user:manage'`}</code>
              ).
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex flex-wrap gap-4">
            <Link
              className={cn(
                buttonVariants({ variant: `default`, size: `lg` }),
                `inline-flex min-h-11 min-w-[8.75rem] items-center justify-center px-6`,
              )}
              href="/login"
            >
              Entrar
            </Link>
            <NavigationChips />
          </CardFooter>
        </Card>

        <footer className="text-muted-foreground text-sm">
          <p>
            Tipografia mono para métricas:{" "}
            <span className="font-mono text-foreground tabular-nums">
              GEO·BR 2026-Q2
            </span>
          </p>
        </footer>
      </div>
    </div>
  );
}

function NavigationChips() {
  const demoRoutes: Array<{
    href: string;
    label: string;
    hint?: string;
  }> = [
    { href: `/dashboard`, label: `Painel` },
    { href: `/consultas`, label: `Consultas` },
    { href: `/admin`, label: `Admin`, hint: `user:manage` },
    { href: `/forbidden`, label: `403 exemplo` },
  ];

  return (
    <nav
      aria-label="Vistas de demonstração RBAC"
      className="flex flex-wrap gap-2 md:gap-3"
    >
      {demoRoutes.map((route) => (
        <Link
          key={route.href}
          className={cn(
            buttonVariants({ variant: `outline`, size: `sm` }),
            `inline-flex min-h-11 items-center gap-1.5 px-3 md:min-h-8`,
          )}
          href={route.href}
        >
          <span>{route.label}</span>
          {route.hint ? (
            <span className="text-muted-foreground font-mono text-[0.65rem]">
              ({route.hint})
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}

function SampleChip({ label, bg }: { label: string; bg: string }) {
  return (
    <span className={`rounded-md px-2 py-1 font-medium ${bg}`}>{label}</span>
  );
}

function Stat({
  label,
  value,
  variant,
}: {
  label: string;
  value: string;
  variant: "success" | "info";
}) {
  const ring =
    variant === "success"
      ? "ring-success/35 bg-success/10"
      : "ring-info/35 bg-info/10";

  return (
    <div
      className={`ring-1 rounded-lg px-3 py-2 ${ring}`}
    >
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-heading text-sm font-medium">{value}</p>
    </div>
  );
}
