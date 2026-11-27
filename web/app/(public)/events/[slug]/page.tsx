"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Currency } from "@/types";
import { formatCurrency } from "@/lib/api";
import { MOCK_EVENTS } from "@/lib/mock-data";
import { FaArrowLeftLong } from "react-icons/fa6";

interface EventDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function EventDetailPage({ params }: EventDetailPageProps) {
  const { slug } = use(params);
  const router = useRouter();

  const event =
    MOCK_EVENTS.find((e) => e.slug === slug) || MOCK_EVENTS[0];

  const [currency, setCurrency] = useState<Currency>("CDF");
  const [selectedTierId, setSelectedTierId] = useState<string>(
    event.ticket_tiers[0]?.id || ""
  );
  const [quantity, setQuantity] = useState<number>(1);

  const selectedTier =
    event.ticket_tiers.find((t) => t.id === selectedTierId) ||
    event.ticket_tiers[0];

  const unitPrice = selectedTier
    ? parseFloat(
        currency === "CDF" ? selectedTier.price_cdf : selectedTier.price_usd
      )
    : 0;
  const totalAmount = unitPrice * quantity;

  function handleProceedToCheckout() {
    const query = new URLSearchParams({
      event: event.slug,
      tier: selectedTier.id,
      qty: String(quantity),
      currency,
    });
    router.push(`/checkout?${query.toString()}`);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs font-medium tracking-[0.25em] text-zinc-500 uppercase hover:text-zinc-950 dark:hover:text-white"
        >
          <FaArrowLeftLong /> Retour au catalogue
        </Link>

        {/* Sélecteur de devise */}
        <div className="inline-grid grid-cols-2 border border-zinc-300 p-1 dark:border-zinc-700">
          <button
            type="button"
            onClick={() => setCurrency("CDF")}
            className={`cursor-pointer px-3 py-1 text-xs font-semibold uppercase ${
              currency === "CDF"
                ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                : "text-zinc-500"
            }`}
          >
            CDF (FC)
          </button>
          <button
            type="button"
            onClick={() => setCurrency("USD")}
            className={`cursor-pointer px-3 py-1 text-xs font-semibold uppercase ${
              currency === "USD"
                ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                : "text-zinc-500"
            }`}
          >
            USD ($)
          </button>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Colonne Gauche : Présentation de l'événement */}
        <div className="space-y-8 lg:col-span-7">
          <div className="relative flex h-80 flex-col justify-between overflow-hidden border border-zinc-200 bg-zinc-950 p-8 text-white sm:h-96 dark:border-zinc-800">
            {event.image && (
              <>
                <img
                  src={event.image}
                  alt={event.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/50" />
              </>
            )}
            <div className="relative z-10 flex items-center justify-between">
              <span className="border border-white/40 bg-black/60 px-3 py-1 text-xs font-semibold tracking-[0.25em] uppercase backdrop-blur-xs">
                {event.city}
              </span>
              <span className="bg-black/60 px-3 py-1 text-xs tracking-[0.25em] text-zinc-200 uppercase backdrop-blur-xs">
                {event.category}
              </span>
            </div>
            <div className="relative z-10">
              <p className="font-mono text-xs text-zinc-300">
                {new Date(event.start_at).toLocaleString("fr-CD", {
                  dateStyle: "full",
                  timeStyle: "short",
                })}
              </p>
              <h1 className="mt-2 text-2xl font-light tracking-tight sm:text-4xl">
                {event.title}
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border border-zinc-200 p-6 sm:grid-cols-3 dark:border-zinc-800">
            <div>
              <span className="block text-[10px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
                Lieu &amp; Salle
              </span>
              <p className="mt-1 text-sm font-medium">{event.venue_name}</p>
            </div>
            <div>
              <span className="block text-[10px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
                Ville (RDC)
              </span>
              <p className="mt-1 text-sm font-medium">{event.city}</p>
            </div>
            <div>
              <span className="block text-[10px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
                Coordonnées GPS
              </span>
              <p className="mt-1 font-mono text-xs text-zinc-500">
                {event.latitude}, {event.longitude}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <h2 className="text-xs font-semibold tracking-[0.25em] text-zinc-500 uppercase">
              À propos de l&apos;événement &amp; Sécurité
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Billet électronique nominatif sécurisé par signature
              cryptographique HMAC-SHA256. Chaque billet donne droit à un
              passage unique contrôlé par scanner haute vitesse aux portes de{" "}
              <strong>{event.venue_name}</strong>.
            </p>
          </div>
        </div>

        {/* Colonne Droite : Sélection des catégories de billets & Panier */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6 border border-zinc-200 p-6 sm:p-8 dark:border-zinc-800">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
                Sélection des places
              </p>
              <h2 className="mt-1 text-xl font-light">Catégories de Billets</h2>
            </div>

            <div className="space-y-3">
              {event.ticket_tiers.map((tier) => {
                const isSelected = tier.id === selectedTier?.id;
                const price =
                  currency === "CDF" ? tier.price_cdf : tier.price_usd;

                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      setSelectedTierId(tier.id);
                      setQuantity(1);
                    }}
                    className={`w-full cursor-pointer border p-4 text-left transition ${
                      isSelected
                        ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                        : "border-zinc-200 hover:border-zinc-950 dark:border-zinc-800 dark:hover:border-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold tracking-wide uppercase">
                        {tier.name}
                      </span>
                      <span className="text-base font-bold">
                        {formatCurrency(price, currency)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs opacity-75">
                      <span>
                        Stock restant : {tier.available_quantity} places
                      </span>
                      <span>Max {tier.max_per_order} / commande</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sélecteur de quantité */}
            {selectedTier && (
              <div className="flex items-center justify-between border-t border-zinc-200 pt-5 dark:border-zinc-800">
                <span className="text-xs font-semibold tracking-[0.2em] uppercase">
                  Quantité
                </span>
                <div className="flex items-center border border-zinc-300 dark:border-zinc-700">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="cursor-pointer px-4 py-2 text-sm font-bold hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    −
                  </button>
                  <span className="px-5 font-mono text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(selectedTier.max_per_order, q + 1)
                      )
                    }
                    className="cursor-pointer px-4 py-2 text-sm font-bold hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Total & Bouton de réservation 10 min */}
            <div className="space-y-4 border-t border-zinc-200 pt-5 dark:border-zinc-800">
              <div className="flex items-baseline justify-between">
                <span className="text-xs tracking-[0.2em] text-zinc-500 uppercase">
                  Total à payer
                </span>
                <span className="text-2xl font-bold">
                  {formatCurrency(totalAmount, currency)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full cursor-pointer bg-zinc-950 py-4 text-xs font-semibold tracking-[0.25em] text-white uppercase transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Réserver &amp; Payer (Verrouillage 10 min)
              </button>

              <p className="text-center text-[11px] text-zinc-400">
                Vos places sont verrouillées pendant 10 minutes pour éviter
                toute survente.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
