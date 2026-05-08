"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const errId = useId();
  const [email, setEmail] = useState(``);
  const [password, setPassword] = useState(``);
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setBusy(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/auth/login`, {
        method: `POST`,
        credentials: `include`,
        headers: [[`Content-Type`, `application/json`]],
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const payload = (await res.json()) as {
        error?: string;
      };

      if (!res.ok) {
        const msg =
          typeof payload?.error === `string` ? payload.error : `Falha no login.`;
        setErrorMsg(msg);
        return;
      }

      router.push(`/dashboard`);
      router.refresh();
    } catch {
      setErrorMsg(`Não foi possível contactar o servidor.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="text-center">
        <CardTitle>Entrar na conta</CardTitle>
        <CardDescription>
          Utilize credenciais com papel <strong>member</strong> ou{" "}
          <strong>admin</strong> da base de dados.
        </CardDescription>
      </CardHeader>

      <form onSubmit={(e) => void onSubmit(e)} noValidate>
        <CardContent className="space-y-6">
          {errorMsg ? (
            <Alert variant="destructive" aria-live="polite" id={errId}>
              <AlertTitle>Falhou o acesso</AlertTitle>
              <AlertDescription>{errorMsg}</AlertDescription>
            </Alert>
          ) : null}

          <div className="grid gap-2">
            <Label htmlFor={`login-email`}>Correio eletrónico</Label>
            <Input
              id="login-email"
              autoComplete="email"
              autoCapitalize="none"
              type="email"
              inputMode="email"
              name="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={errorMsg !== null ? true : undefined}
              aria-describedby={errorMsg ? errId : undefined}
              className="md:text-base min-h-11 text-[16px] md:h-11"
              placeholder="conta@sua-organizacao.com"
              disabled={busy}
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={`login-password`}>Palavra-passe</Label>
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground shrink-0 text-xs underline-offset-4 hover:underline"
                aria-pressed={showPw}
                aria-label={showPw ? `Ocultar palavra-passe` : `Mostrar palavra-passe`}
                onClick={() => setShowPw((v) => !v)}
              >
                {showPw ? `Ocultar` : `Mostrar`}
              </button>
            </div>
            <Input
              id="login-password"
              autoComplete="current-password"
              type={showPw ? `text` : `password`}
              name="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={errorMsg !== null ? true : undefined}
              className="md:text-base min-h-11 text-[16px] md:h-11"
              disabled={busy}
            />
          </div>

          <Button
            type="submit"
            className="h-11 w-full min-h-[2.75rem] text-[16px]"
            disabled={busy}
          >
            {busy ? `A iniciar sessão…` : `Continuar`}
          </Button>
        </CardContent>
      </form>

      <CardFooter className="flex-col gap-4 border-t text-center">
        <p className="text-muted-foreground text-xs">
          O cookie HTTP-only{" "}
          <code className="font-mono text-foreground tracking-tight">{`'session'`}</code>
          guarda o JWT após sessão válida.
        </p>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: `outline`, size: `lg` }),
            `flex min-h-11 w-full items-center justify-center`,
          )}
        >
          Voltar ao Início
        </Link>
      </CardFooter>
    </Card>
  );
}
