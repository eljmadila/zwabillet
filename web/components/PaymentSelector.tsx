import React from "react";
import { Currency, PaymentProvider } from "@/types";

interface PaymentSelectorProps {
  selectedProvider: PaymentProvider;
  selectedCurrency: Currency;
  onSelectProvider: (provider: PaymentProvider) => void;
  onSelectCurrency: (currency: Currency) => void;
}

export function PaymentSelector({
  selectedProvider,
  selectedCurrency,
  onSelectProvider,
  onSelectCurrency,
}: PaymentSelectorProps) {
  return (
    <section className="space-y-5 border border-zinc-200 p-6 dark:border-zinc-800">
      <div>
        <h4 className="mb-2.5 text-xs font-medium tracking-[0.2em] text-zinc-500 uppercase">
          Devise de paiement
        </h4>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onSelectCurrency("CDF")}
            aria-pressed={selectedCurrency === "CDF"}
            className={`cursor-pointer border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              selectedCurrency === "CDF"
                ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
            }`}
          >
            Franc Congolais (CDF)
          </button>
          <button
            type="button"
            onClick={() => onSelectCurrency("USD")}
            aria-pressed={selectedCurrency === "USD"}
            className={`cursor-pointer border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              selectedCurrency === "USD"
                ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
            }`}
          >
            Dollar Américain (USD)
          </button>
        </div>
      </div>

      <div>
        <h4 className="mb-2.5 text-xs font-medium tracking-[0.2em] text-zinc-500 uppercase">
          Moyen de paiement RDC
        </h4>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onSelectProvider("AIRTEL")}
            aria-pressed={selectedProvider === "AIRTEL"}
            className={`cursor-pointer border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              selectedProvider === "AIRTEL"
                ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
            }`}
          >
            Airtel Money (+243 97/99)
          </button>
          <button
            type="button"
            onClick={() => onSelectProvider("MPESA")}
            aria-pressed={selectedProvider === "MPESA"}
            className={`cursor-pointer border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              selectedProvider === "MPESA"
                ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
            }`}
          >
            Vodacom M-Pesa (+243 81/82/83)
          </button>
          <button
            type="button"
            onClick={() => onSelectProvider("CARD")}
            aria-pressed={selectedProvider === "CARD"}
            className={`cursor-pointer border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              selectedProvider === "CARD"
                ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
            }`}
          >
            Carte Bancaire (Visa / Mastercard)
          </button>
        </div>
      </div>
    </section>
  );
}
