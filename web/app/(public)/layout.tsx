import React from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950 dark:bg-zinc-950 dark:text-white">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <Logo variant="wordmark" size="md" />
          </Link>

          <nav className="hidden items-center gap-8 text-xs font-medium tracking-[0.2em] uppercase md:flex">
            <Link
              href="/"
              className="text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              Catalogue
            </Link>
            <Link
              href="/tickets"
              className="text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              Mes Billets (E-Wallet)
            </Link>
            <Link
              href="/dashboard"
              className="text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              Espace Organisateur
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="border border-zinc-300 px-4 py-2 text-xs font-semibold tracking-[0.2em] uppercase transition hover:border-zinc-950 dark:border-zinc-700 dark:hover:border-white"
            >
              Connexion
            </Link>
            <Link
              href="/register"
              className="bg-zinc-950 px-4 py-2 text-xs font-semibold tracking-[0.2em] text-white uppercase transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Inscription
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-zinc-200 py-10 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <div className="flex items-center gap-4">
            <Logo variant="wordmark" size="sm" />
            <span>•</span>
            <span>KINSHASA • LUBUMBASHI • GOMA • BUKAVU • KOLWEZI • KISANGANI</span>
          </div>
          <div>
            Airtel Money • Vodacom M-Pesa • Visa / Mastercard • QR HMAC-SHA256
          </div>
        </div>
      </footer>
    </div>
  );
}
