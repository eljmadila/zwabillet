"use client";

import React, { useState } from "react";

interface PayoutItem {
  id: string;
  organizer: string;
  destination: string;
  amount: string;
  commission: string;
  status: "PENDING" | "PAID";
}

export default function AdminPayoutsPage() {
  const [commissionRate, setCommissionRate] = useState("5.0");
  const [payouts, setPayouts] = useState<PayoutItem[]>([
    {
      id: "PAY-2026-01",
      organizer: "KinEvents SARL",
      destination: "Rawbank USD •••• 8821",
      amount: "$45,837.50",
      commission: "$2,412.50 (5%)",
      status: "PENDING",
    },
    {
      id: "PAY-2026-02",
      organizer: "KinEvents SARL",
      destination: "Airtel Money +243 97 111 2233",
      amount: "130 636 875 FC",
      commission: "6 875 625 FC (5%)",
      status: "PENDING",
    },
    {
      id: "PAY-2026-03",
      organizer: "Katanga Sports & Events",
      destination: "Vodacom M-Pesa +243 81 700 5544",
      amount: "$12,350.00",
      commission: "$650.00 (5%)",
      status: "PAID",
    },
  ]);

  function markAsPaid(id: string) {
    setPayouts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "PAID" } : p))
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
          Administration Financière
        </p>
        <h1 className="mt-1 text-3xl font-light tracking-tight">
          Commissions Plateforme &amp; Reversements (Payouts)
        </h1>
      </div>

      {/* Paramétrage du taux de commission */}
      <section className="max-w-lg space-y-4 border border-zinc-200 p-6 dark:border-zinc-800">
        <h2 className="text-xs font-semibold tracking-[0.2em] text-zinc-500 uppercase">
          Paramétrage de la Commission ZwaBillet
        </h2>
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium uppercase">
              Commission prélevée par billet vendu (%)
            </label>
            <input
              type="number"
              step="0.5"
              value={commissionRate}
              onChange={(e) => setCommissionRate(e.target.value)}
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-2.5 font-mono text-sm outline-none dark:border-zinc-700"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              alert(`Taux de commission fixé à ${commissionRate}%`)
            }
            className="cursor-pointer bg-zinc-950 px-5 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase dark:bg-white dark:text-zinc-950"
          >
            Enregistrer
          </button>
        </div>
      </section>

      {/* File d'attente des virements aux organisateurs */}
      <section className="space-y-4">
        <h2 className="text-xs font-semibold tracking-[0.2em] text-zinc-500 uppercase">
          Virements Marchands vers les Organisateurs
        </h2>
        <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold tracking-[0.2em] text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-900">
              <tr>
                <th className="px-6 py-4">Référence</th>
                <th className="px-6 py-4">Organisateur</th>
                <th className="px-6 py-4">Compte Destinataire</th>
                <th className="px-6 py-4">Net à Verser</th>
                <th className="px-6 py-4">Commission</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {payouts.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-4 font-mono text-xs font-semibold">
                    {p.id}
                  </td>
                  <td className="px-6 py-4 font-medium">{p.organizer}</td>
                  <td className="px-6 py-4 font-mono text-xs">
                    {p.destination}
                  </td>
                  <td className="px-6 py-4 font-semibold">{p.amount}</td>
                  <td className="px-6 py-4 text-xs text-zinc-500">
                    {p.commission}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 text-[10px] font-semibold tracking-[0.15em] uppercase ${
                        p.status === "PAID"
                          ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                          : "border border-zinc-400"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {p.status === "PENDING" ? (
                      <button
                        type="button"
                        onClick={() => markAsPaid(p.id)}
                        className="cursor-pointer bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-white uppercase dark:bg-white dark:text-zinc-950"
                      >
                        Exécuter Virement
                      </button>
                    ) : (
                      <span className="text-xs text-zinc-400">Viré ✓</span>
                    )}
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
