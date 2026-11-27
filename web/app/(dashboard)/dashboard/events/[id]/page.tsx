"use client";

import React, { use } from "react";
import Link from "next/link";
import { MOCK_EVENTS } from "@/lib/mock-data";

interface OrganizerEventDetailPageProps {
  params: Promise<{ id: string }>;
}

const MOCK_SCAN_LOGS = [
  {
    id: "scan-01",
    ticket_code: "ZWA-KIN-2026-9901",
    tier: "VIP Pelouse Or",
    scanner: "Agent Porte VIP-A",
    device: "Samsung Galaxy A34 (Offline Sync)",
    result: "VALID",
    time: "18:04:12",
  },
  {
    id: "scan-02",
    ticket_code: "ZWA-KIN-2026-4410",
    tier: "Standard Gradin",
    scanner: "Agent Porte Nord-1",
    device: "iPhone 13",
    result: "ALREADY_USED",
    time: "18:06:49",
  },
  {
    id: "scan-03",
    ticket_code: "FAKE-QR-99102",
    tier: "Inconnu",
    scanner: "Agent Porte Sud-2",
    device: "Redmi Note 12",
    result: "INVALID",
    time: "18:09:03",
  },
];

export default function OrganizerEventDetailPage({
  params,
}: OrganizerEventDetailPageProps) {
  const { id } = use(params);
  const event = MOCK_EVENTS.find((e) => e.id === id) || MOCK_EVENTS[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/dashboard/events"
            className="text-xs text-zinc-500 underline"
          >
            ← Retour à mes événements
          </Link>
          <h1 className="mt-2 text-3xl font-light tracking-tight">
            {event.title}
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            {event.city} • {event.venue_name} • Statut : {event.status}
          </p>
        </div>

        <button
          type="button"
          className="cursor-pointer bg-zinc-950 px-4 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase dark:bg-white dark:text-zinc-950"
        >
          Générer Manifeste Offline (SQLite)
        </button>
      </div>

      {/* État des Quotas par Catégorie */}
      <section className="space-y-4">
        <h2 className="text-xs font-semibold tracking-[0.25em] text-zinc-500 uppercase">
          État des Stocks &amp; Verrous Panier (10 min)
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {event.ticket_tiers.map((tier) => (
            <div
              key={tier.id}
              className="border border-zinc-200 p-5 dark:border-zinc-800"
            >
              <p className="text-xs font-semibold tracking-wider uppercase">
                {tier.name}
              </p>
              <p className="mt-2 font-mono text-2xl font-light">
                {tier.sold_quantity} / {tier.total_quantity}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {tier.reserved_quantity} verrouillés en panier •{" "}
                {tier.available_quantity} disponibles
              </p>
              <p className="mt-3 border-t border-zinc-200 pt-2 font-mono text-xs dark:border-zinc-800">
                ${tier.price_usd} | {tier.price_cdf} FC
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Journal d'Audit des Scans aux Portes (ScanLogs) */}
      <section className="space-y-4">
        <h2 className="text-xs font-semibold tracking-[0.25em] text-zinc-500 uppercase">
          Journal d&apos;Audit des Passages aux Portes (ScanLogs)
        </h2>
        <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold tracking-[0.2em] text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-900">
              <tr>
                <th className="px-6 py-3.5">Code Billet</th>
                <th className="px-6 py-3.5">Catégorie</th>
                <th className="px-6 py-3.5">Agent &amp; Appareil</th>
                <th className="px-6 py-3.5">Heure</th>
                <th className="px-6 py-3.5">Résultat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {MOCK_SCAN_LOGS.map((log) => (
                <tr key={log.id}>
                  <td className="px-6 py-4 font-mono text-xs font-semibold">
                    {log.ticket_code}
                  </td>
                  <td className="px-6 py-4 text-xs">{log.tier}</td>
                  <td className="px-6 py-4 text-xs">
                    <p className="font-medium">{log.scanner}</p>
                    <p className="text-zinc-400">{log.device}</p>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">{log.time}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 text-[10px] font-semibold tracking-[0.15em] uppercase ${
                        log.result === "VALID"
                          ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                          : "border border-red-500 text-red-600"
                      }`}
                    >
                      {log.result}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
