import Link from "next/link";

import { PERMISSION_MANAGE_USERS, PERMISSION_READ_USERS } from "@/lib/auth/constants";
import { getServerSession } from "@/lib/server/session";

import { LogoutButton } from "@/components/logout-button";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function AppHeader() {
  const session = await getServerSession();
  const canAdmin = session?.permissions.includes(PERMISSION_MANAGE_USERS);
  const canReadUsers = session?.permissions.includes(PERMISSION_READ_USERS);

  return (
    <header className="bg-card/85 border-border sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 md:h-14 md:py-0">
        <Link
          href="/"
          className="font-heading text-foreground shrink-0 text-base font-semibold tracking-tight"
        >
          Demo RBAC
        </Link>

        <nav
          aria-label="Principal"
          className="flex flex-1 flex-wrap items-center justify-end gap-2 text-sm md:gap-4"
        >
          <Link className={navLinkCls()} href="/">
            Início
          </Link>

          {!session ? (
            <Link
              className={cn(buttonVariants({ size: `sm` }), `min-h-11 shrink-0 md:min-h-8`)}
              href="/login"
            >
              Entrar
            </Link>
          ) : (
            <>
              <span className="text-muted-foreground hidden truncate text-xs sm:inline max-w-[12rem] md:max-w-xs">
                {session.email}
              </span>
              <Link className={navLinkCls()} href="/dashboard">
                Painel
              </Link>
              {canReadUsers ? (
                <Link className={navLinkCls()} href="/consultas">
                  Consultas{" "}
                  <span className="text-muted-foreground">
                    (<code className="font-mono text-[0.65rem]">user:read</code>)
                  </span>
                </Link>
              ) : null}
              {canAdmin ? (
                <Link className={navLinkCls()} href="/admin">
                  Admin{" "}
                  <span className="text-muted-foreground">
                    (<code className="font-mono text-[0.65rem]">user:manage</code>)
                  </span>
                </Link>
              ) : null}
              <LogoutButton />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function navLinkCls(): string {
  return `hover:text-primary text-muted-foreground focus-visible:text-foreground shrink-0 rounded-md px-2 py-3 text-xs font-medium transition-colors md:text-sm md:py-2 focus-visible:ring-3 focus-visible:ring-ring/50`;
}
