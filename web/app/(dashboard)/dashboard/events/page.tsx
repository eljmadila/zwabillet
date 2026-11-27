"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MOCK_EVENTS } from "@/lib/mock-data";

export default function OrganizerEventsListPage() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const events = MOCK_EVENTS.filter((e) =>
    statusFilter === "ALL" ? true : e.status === statusFilter
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
            Catalogue Promoteur
          </p>
          <h1 className="mt-1 text-3xl font-light tracking-tight">
            Mes Événements &amp; Quotas
          </h1>
        </div>
        <Link
          href="/dashboard/events/new"
          className="bg-zinc-950 px-5 py-3 text-xs font-semibold tracking-[0.2em] text-white uppercase dark:bg-white dark:text-zinc-950"
        >
          + Créer un Événement
        </Link>
      </div>

      {/* Filtres de statut */}
      <div className="flex flex-wrap gap-2">
        {["ALL", "PUBLISHED", "DRAFT", "COMPLETED", "CANCELLED"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`cursor-pointer border px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              statusFilter === st
                ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                : "border-zinc-300 text-zinc-500 dark:border-zinc-700"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Tableau des événements */}
      <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold tracking-[0.2em] text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-900">
            <tr>
              <th className="px-6 py-4">Événement</th>
              <th className="px-6 py-4">Ville &amp; Lieu</th>
              <th className="px-6 py-4">Statut</th>
              <th className="px-6 py-4">Vendus / Capacité</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {events.map((evt) => {
              const sold = evt.ticket_tiers.reduce(
                (a, t) => a + t.sold_quantity,
                0
              );
              const reserved = evt.ticket_tiers.reduce(
                (a, t) => a + t.reserved_quantity,
                0
              );
              const total = evt.ticket_tiers.reduce(
                (a, t) => a + t.total_quantity,
                0
              );

              return (
                <tr key={evt.id}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {evt.image && (
                        <img
                          src={evt.image}
                          alt={evt.title}
                          className="h-11 w-16 border border-zinc-200 object-cover dark:border-zinc-800"
                        />
                      )}
                      <div>
                        <p className="font-medium">{evt.title}</p>
                        <p className="text-xs text-zinc-500">{evt.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs">
                    <p className="font-semibold">{evt.city}</p>
                    <p className="text-zinc-500">{evt.venue_name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="border border-zinc-300 px-2.5 py-1 text-[10px] font-semibold tracking-[0.15em] uppercase dark:border-zinc-700">
                      {evt.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">
                    <p>
                      {sold} vendus • {reserved} réservés (10m)
                    </p>
                    <p className="text-zinc-400">Sur {total} places</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/dashboard/events/${evt.id}`}
                      className="border border-zinc-950 px-3 py-1.5 text-xs font-semibold tracking-wider uppercase hover:bg-zinc-950 hover:text-white dark:border-white dark:hover:bg-white dark:hover:text-zinc-950"
                    >
                      Piloter →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
