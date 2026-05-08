"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onLogout() {
    setPending(true);
    try {
      await fetch(`/api/auth/logout`, {
        method: `POST`,
        credentials: `include`,
      });
    } finally {
      setPending(false);
      router.push(`/login`);
      router.refresh();
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="min-h-11 md:min-h-8"
      disabled={pending}
      onClick={() => void onLogout()}
    >
      {pending ? `A sair…` : `Sair`}
    </Button>
  );
}
