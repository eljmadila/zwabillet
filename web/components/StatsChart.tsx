import React from "react";

interface StatsChartProps {
  revenueUsd: string;
  revenueCdf: string;
  byChannel: {
    AIRTEL: number;
    MPESA: number;
    CARD: number;
  };
}

export function StatsChart({
  revenueUsd,
  revenueCdf,
  byChannel,
}: StatsChartProps) {
  return (
    <section className="border border-zinc-200 p-6 dark:border-zinc-800">
      <h3 className="text-xs font-semibold tracking-[0.2em] text-zinc-500 uppercase">
        Revenus &amp; Ventilation par Canal
      </h3>
      <div className="mt-4 flex gap-8 text-base">
        <p>
          Total USD : <strong>{revenueUsd} $</strong>
        </p>
        <p>
          Total CDF : <strong>{revenueCdf} FC</strong>
        </p>
      </div>
      <ul className="mt-4 space-y-1.5 border-t border-zinc-200 pt-4 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
        <li>Airtel Money : {byChannel.AIRTEL} transactions</li>
        <li>Vodacom M-Pesa : {byChannel.MPESA} transactions</li>
        <li>Cartes Bancaires : {byChannel.CARD} transactions</li>
      </ul>
    </section>
  );
}
