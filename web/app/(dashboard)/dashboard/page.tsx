"use client";

import React from "react";
import Link from "next/link";
import { StatsChart } from "@/components/StatsChart";
import { MOCK_EVENTS } from "@/lib/mock-data";

export default function OrganizerDashboardPage() {
  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
            Tableau de Bord Promoteur
          </p>
          <h1 className="mt-1 text-3xl font-light tracking-tight">
            Vue d&apos;ensemble &amp; Ventes en Temps Réel
          </h1>
        </div>
        <div className="flex gap-3">
          <Link
            href="/dashboard/finance"
            className="border border-zinc-300 px-4 py-2.5 text-xs font-semibold tracking-[0.15em] uppercase dark:border-zinc-700"
          >
            Exporter Rapport
          </Link>
          <Link
            href="/dashboard/events/new"
            className="bg-zinc-950 px-4 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase dark:bg-white dark:text-zinc-950"
          >
            + Créer un Événement
          </Link>
        </div>
      </div>

      {/* KPIs Financiers Double Devise (USD & CDF) */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-zinc-200 p-6 dark:border-zinc-800">
          <span className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
            Chiffre d&apos;Affaires (USD)
          </span>
          <p className="mt-3 text-3xl font-light">$48,250.00</p>
          <p className="mt-1 text-xs text-zinc-500">+18.4% cette semaine</p>
        </div>

        <div className="border border-zinc-200 p-6 dark:border-zinc-800">
          <span className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
            Chiffre d&apos;Affaires (CDF)
          </span>
          <p className="mt-3 text-3xl font-light">137 512 500 FC</p>
          <p className="mt-1 text-xs text-zinc-500">Airtel Money &amp; M-Pesa</p>
        </div>

        <div className="border border-zinc-200 p-6 dark:border-zinc-800">
          <span className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
            Billets Vendus
          </span>
          <p className="mt-3 text-3xl font-light">21 110 / 28 300</p>
          <p className="mt-1 text-xs text-zinc-500">
            Taux de remplissage : 74.6%
          </p>
        </div>

        <div className="border border-zinc-200 p-6 dark:border-zinc-800">
          <span className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
            Agents Scanners Actifs
          </span>
          <p className="mt-3 text-3xl font-light">14 Portes</p>
          <p className="mt-1 text-xs text-zinc-500">
            Manifeste Offline synchronisé
          </p>
        </div>
      </div>

      {/* Ventilation par Canal & Derniers Événements */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <StatsChart
            revenueUsd="48,250.00"
            revenueCdf="137 512 500"
            byChannel={{
              AIRTEL: 9840,
              MPESA: 8920,
              CARD: 2350,
            }}
          />
        </div>

        <div className="border border-zinc-200 p-6 lg:col-span-7 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-zinc-500 uppercase">
              Événements Actifs
            </h3>
            <Link
              href="/dashboard/events"
              className="text-xs font-semibold underline"
            >
              Voir tout →
            </Link>
          </div>

          <div className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
            {MOCK_EVENTS.slice(0, 3).map((evt) => {
              const sold = evt.ticket_tiers.reduce(
                (a, t) => a + t.sold_quantity,
                0
              );
              const total = evt.ticket_tiers.reduce(
                (a, t) => a + t.total_quantity,
                0
              );
              const pct = Math.round((sold / total) * 100);

              return (
                <div
                  key={evt.id}
                  className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <Link
                      href={`/dashboard/events/${evt.id}`}
                      className="font-medium hover:underline"
                    >
                      {evt.title}
                    </Link>
                    <p className="text-xs text-zinc-500">
                      {evt.city} • {evt.venue_name}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-xs font-semibold">
                      {sold} / {total} billets ({pct}%)
                    </p>
                    <Link
                      href={`/dashboard/events/${evt.id}`}
                      className="text-[11px] text-zinc-500 underline"
                    >
                      Gérer quotas &amp; scans
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
