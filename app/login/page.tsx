import type { Metadata } from "next";

import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: `Entrar · base-nodejs-nextjs-react`,
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[70dvh] flex-col justify-center px-4 py-10 md:py-16">
      <LoginForm />
    </div>
  );
}
