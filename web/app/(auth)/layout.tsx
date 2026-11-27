import React from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { FaArrowLeftLong } from "react-icons/fa6";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-white p-6 text-zinc-950 sm:p-12 dark:bg-zinc-950 dark:text-white">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.25em] text-zinc-500 uppercase transition hover:text-zinc-950 dark:hover:text-white"
        >
          <FaArrowLeftLong /> Retour au catalogue
        </Link>
        <Link href="/">
          <Logo variant="wordmark" size="sm" />
        </Link>
      </header>

      <main className="mx-auto my-auto w-full max-w-md py-10">{children}</main>

      <footer className="text-center text-xs text-zinc-400 dark:text-zinc-600">
        © {new Date().getFullYear()} ZwaBillet RDC — Paiements chiffrés TLS 1.3
      </footer>
    </div>
  );
}
