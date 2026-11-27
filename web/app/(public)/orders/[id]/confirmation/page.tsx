"use client";

import React, { use } from "react";
import Link from "next/link";
import { MOCK_WALLET_TICKETS } from "@/lib/mock-data";

interface OrderConfirmationPageProps {
  params: Promise<{ id: string }>;
}

export default function OrderConfirmationPage({
  params,
}: OrderConfirmationPageProps) {
  const { id } = use(params);
  const ticket = MOCK_WALLET_TICKETS[0];

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <div className="border border-zinc-200 p-8 sm:p-12 dark:border-zinc-800">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-center dark:border-zinc-800">
          <div>
            <span className="inline-block bg-zinc-950 px-3 py-1 text-[10px] font-semibold tracking-[0.25em] text-white uppercase dark:bg-white dark:text-zinc-950">
              PAIEMENT CONFIRMÉ • BILLET ÉMIS
            </span>
            <h1 className="mt-3 text-2xl font-light sm:text-3xl">
              Commande #{id}
            </h1>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
              Envoi Multicanal
            </p>
            <p className="mt-1 text-xs font-medium">
              E-Wallet • WhatsApp • SMS • PDF
            </p>
          </div>
        </div>

        {/* Billet avec QR Code signé HMAC-SHA256 */}
        <div className="mt-8 grid gap-8 border border-zinc-200 p-6 sm:grid-cols-12 dark:border-zinc-800">
          <div className="flex flex-col justify-between space-y-4 sm:col-span-7">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
                {ticket.event_city} • {ticket.tier_name}
              </p>
              <h2 className="mt-1 text-xl font-medium">{ticket.event_title}</h2>
              <p className="mt-1 text-xs text-zinc-500">{ticket.event_venue}</p>
              <p className="mt-2 font-mono text-xs">{ticket.event_date}</p>
            </div>

            <div className="space-y-1 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <p className="text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                Code Billet Unique
              </p>
              <p className="font-mono text-sm font-bold">{ticket.ticket_code}</p>
              <p className="truncate font-mono text-[10px] text-zinc-400">
                HMAC-SHA256 : {ticket.qr_signature}
              </p>
            </div>
          </div>

          {/* Rendu SVG QR Code */}
          <div className="flex flex-col items-center justify-center border-t border-zinc-200 pt-6 sm:col-span-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 dark:border-zinc-800">
            <div className="border-2 border-zinc-950 bg-white p-3 text-zinc-950">
              <svg
                viewBox="0 0 100 100"
                className="h-32 w-32"
                fill="currentColor"
              >
                <rect x="8" y="8" width="26" height="26" />
                <rect x="13" y="13" width="16" height="16" fill="#fff" />
                <rect x="17" y="17" width="8" height="8" />
                <rect x="66" y="8" width="26" height="26" />
                <rect x="71" y="13" width="16" height="16" fill="#fff" />
                <rect x="75" y="17" width="8" height="8" />
                <rect x="8" y="66" width="26" height="26" />
                <rect x="13" y="71" width="16" height="16" fill="#fff" />
                <rect x="17" y="75" width="8" height="8" />
                <rect x="42" y="12" width="6" height="6" />
                <rect x="52" y="18" width="6" height="12" />
                <rect x="42" y="36" width="16" height="6" />
                <rect x="14" y="44" width="18" height="6" />
                <rect x="44" y="48" width="10" height="10" />
                <rect x="64" y="44" width="6" height="18" />
                <rect x="78" y="50" width="12" height="6" />
                <rect x="42" y="68" width="12" height="6" />
                <rect x="58" y="74" width="14" height="14" />
                <rect x="80" y="68" width="8" height="20" />
              </svg>
            </div>
            <span className="mt-2 text-[10px] font-semibold tracking-[0.2em] uppercase">
              QR Code Signé
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 cursor-pointer bg-zinc-950 py-3.5 text-xs font-semibold tracking-[0.2em] text-white uppercase transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
          >
            Télécharger / Imprimer le PDF
          </button>
          <Link
            href="/tickets"
            className="flex-1 border border-zinc-300 py-3.5 text-center text-xs font-semibold tracking-[0.2em] uppercase transition hover:border-zinc-950 dark:border-zinc-700 dark:hover:border-white"
          >
            Ouvrir mon Portefeuille (E-Wallet)
          </Link>
        </div>
      </div>
    </main>
  );
}
