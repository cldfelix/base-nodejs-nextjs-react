import "./globals.css";

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { AppHeader } from "@/components/app-header";

import { cn } from "@/lib/utils";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans-loaded",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono-loaded",
});

export const metadata: Metadata = {
  title: "base-nodejs-nextjs-react",
  description: "Projeto base com Next.js e React",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={cn(geistSans.variable, geistMono.variable, "dark")}>
      <body
        className={cn(`bg-background text-foreground flex min-h-dvh flex-col antialiased`)}
      >
        <a
          href="#conteudo-principal"
          className="bg-background ring-ring sr-only shrink-0 overflow-hidden whitespace-nowrap rounded-md px-4 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:shadow-xl focus:ring-4"
        >
          Saltar para o conteúdo
        </a>
        <AppHeader />
        <main
          id="conteudo-principal"
          tabIndex={-1}
          className="outline-none flex flex-1 flex-col"
        >
          {children}
        </main>
      </body>
    </html>
  );
}
