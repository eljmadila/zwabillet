"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

const ORGANIZER_LINKS = [
  { label: "Vue d'ensemble", href: "/dashboard" },
  { label: "Mes Événements", href: "/dashboard/events" },
  { label: "+ Créer un Événement", href: "/dashboard/events/new" },
  { label: "Agents Scanners", href: "/dashboard/scanners" },
  { label: "Finances & Reversements", href: "/dashboard/finance" },
  { label: "Dossier Légal (KYC)", href: "/dashboard/kyc" },
];

const ADMIN_LINKS = [
  { label: "Validation KYC Promoteurs", href: "/dashboard/admin/kyc" },
  { label: "Commissions & Payouts", href: "/dashboard/admin/payouts" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-white text-zinc-950 lg:grid lg:grid-cols-12 dark:bg-zinc-950 dark:text-white">
      {/* Sidebar Latérale Organisateur & Admin */}
      <aside className="flex flex-col justify-between border-b border-zinc-200 p-6 lg:col-span-3 lg:min-h-screen lg:border-r lg:border-b-0 xl:col-span-2 dark:border-zinc-800">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <Link href="/">
              <Logo variant="wordmark" size="sm" />
            </Link>
            <span className="border border-zinc-300 px-2 py-0.5 text-[9px] font-semibold tracking-[0.2em] uppercase dark:border-zinc-700">
              PRO
            </span>
          </div>

          {/* Navigation Promoteur */}
          <div className="space-y-2">
            <p className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
              Espace Organisateur
            </p>
            <nav className="flex flex-col gap-1">
              {ORGANIZER_LINKS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2.5 text-xs font-medium tracking-wider uppercase transition ${
                      active
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                        : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Navigation Back-Office Admin */}
          <div className="space-y-2 border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <p className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
              Administration Générale
            </p>
            <nav className="flex flex-col gap-1">
              {ADMIN_LINKS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2.5 text-xs font-medium tracking-wider uppercase transition ${
                      active
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                        : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800">
          <Link
            href="/"
            className="block text-zinc-500 transition hover:text-zinc-950 dark:hover:text-white"
          >
            ← Retour au site public
          </Link>
        </div>
      </aside>

      {/* Contenu Principal */}
      <div className="flex flex-col lg:col-span-9 xl:col-span-10">
        <header className="flex items-center justify-between border-b border-zinc-200 px-8 py-4 dark:border-zinc-800">
          <div className="text-xs font-medium tracking-[0.2em] text-zinc-500 uppercase">
            KinEvents SARL • KYC Approuvé (CD/KIN/RCCM/26-B-001)
          </div>
          <div className="flex items-center gap-3 text-xs">
            <ThemeToggle />
            <Link
              href="/dashboard/events/new"
              className="bg-zinc-950 px-4 py-2 font-semibold tracking-[0.15em] text-white uppercase dark:bg-white dark:text-zinc-950"
            >
              + Nouvel Événement
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-10">{children}</main>
      </div>
    </div>
  );
}
