"use client";

import React, { useState } from "react";

const MOCK_TRANSACTIONS = [
  {
    id: "TX-AIR-9012",
    order: "ORD-2026-8841",
    provider: "AIRTEL",
    phone: "+243 97 ••• 1122",
    amount: "285 000 FC",
    currency: "CDF",
    status: "SUCCESS",
    date: "27 Nov. 2026 • 14:22",
  },
  {
    id: "TX-MPE-8830",
    order: "ORD-2026-8839",
    provider: "MPESA",
    phone: "+243 81 ••• 9044",
    amount: "$50.00",
    currency: "USD",
    status: "SUCCESS",
    date: "27 Nov. 2026 • 13:58",
  },
  {
    id: "TX-CRD-7741",
    order: "ORD-2026-8820",
    provider: "CARD",
    phone: "Visa •••• 4532",
    amount: "$150.00",
    currency: "USD",
    status: "SUCCESS",
    date: "27 Nov. 2026 • 12:15",
  },
];

export default function OrganizerFinancePage() {
  const [payoutRequested, setPayoutRequested] = useState(false);

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
            Comptabilité &amp; Trésorerie
          </p>
          <h1 className="mt-1 text-3xl font-light tracking-tight">
            Finances, Rapports &amp; Reversements (Payouts)
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => alert("Exportation Excel / CSV générée.")}
            className="cursor-pointer border border-zinc-300 px-4 py-2.5 text-xs font-semibold tracking-[0.15em] uppercase dark:border-zinc-700"
          >
            Exporter Excel / CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="cursor-pointer border border-zinc-300 px-4 py-2.5 text-xs font-semibold tracking-[0.15em] uppercase dark:border-zinc-700"
          >
            Rapport Comptable PDF
          </button>
        </div>
      </div>

      {/* Soldes disponibles pour reversement (Payout) */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col justify-between border border-zinc-200 p-6 dark:border-zinc-800">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
              Solde Net Disponible (USD — Commission 5% déduite)
            </span>
            <p className="mt-2 text-3xl font-light">$45,837.50</p>
            <p className="mt-1 text-xs text-zinc-500">
              Compte marchand : Rawbank USD •••• 8821
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPayoutRequested(true)}
            className="mt-6 cursor-pointer bg-zinc-950 py-3 text-xs font-semibold tracking-[0.2em] text-white uppercase dark:bg-white dark:text-zinc-950"
          >
            Demander un Reversement USD
          </button>
        </div>

        <div className="flex flex-col justify-between border border-zinc-200 p-6 dark:border-zinc-800">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
              Solde Net Disponible (CDF — Commission 5% déduite)
            </span>
            <p className="mt-2 text-3xl font-light">130 636 875 FC</p>
            <p className="mt-1 text-xs text-zinc-500">
              Mobile Money Marchand : +243 97 111 2233 (Airtel / M-Pesa)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPayoutRequested(true)}
            className="mt-6 cursor-pointer bg-zinc-950 py-3 text-xs font-semibold tracking-[0.2em] text-white uppercase dark:bg-white dark:text-zinc-950"
          >
            Demander un Reversement CDF
          </button>
        </div>
      </div>

      {payoutRequested && (
        <div className="border border-zinc-950 bg-zinc-50 p-4 text-xs dark:border-white dark:bg-zinc-900">
          Votre demande de reversement (Payout) a été transmise à
          l&apos;administration ZwaBillet pour exécution vers votre compte
          marchand.
        </div>
      )}

      {/* Journal des transactions opérateurs */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold tracking-[0.25em] text-zinc-500 uppercase">
          Journal des Transactions (Airtel Money, Vodacom M-Pesa, Cartes)
        </h2>
        <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold tracking-[0.2em] text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-900">
              <tr>
                <th className="px-6 py-3.5">Réf. Opérateur</th>
                <th className="px-6 py-3.5">Commande</th>
                <th className="px-6 py-3.5">Canal</th>
                <th className="px-6 py-3.5">Compte Payeur</th>
                <th className="px-6 py-3.5">Montant</th>
                <th className="px-6 py-3.5">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {MOCK_TRANSACTIONS.map((tx) => (
                <tr key={tx.id}>
                  <td className="px-6 py-4 font-mono text-xs font-semibold">
                    {tx.id}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">{tx.order}</td>
                  <td className="px-6 py-4 text-xs font-semibold">
                    {tx.provider}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">{tx.phone}</td>
                  <td className="px-6 py-4 font-semibold">{tx.amount}</td>
                  <td className="px-6 py-4">
                    <span className="bg-zinc-950 px-2.5 py-1 text-[10px] font-semibold tracking-[0.15em] text-white uppercase dark:bg-white dark:text-zinc-950">
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
