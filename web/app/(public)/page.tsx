"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Currency, EventCity } from "@/types";
import { formatCurrency } from "@/lib/api";
import { MOCK_EVENTS } from "@/lib/mock-data";

const CITIES: { label: string; value: "ALL" | EventCity }[] = [
  { label: "Toutes les villes", value: "ALL" },
  { label: "Kinshasa", value: "KINSHASA" },
  { label: "Lubumbashi", value: "LUBUMBASHI" },
  { label: "Goma", value: "GOMA" },
  { label: "Bukavu", value: "BUKAVU" },
  { label: "Kolwezi", value: "KOLWEZI" },
  { label: "Kisangani", value: "KISANGANI" },
];

const CATEGORIES = ["Tous", "Concert", "Football", "Festival", "Conférence", "Culture"];

export default function PublicHomePage() {
  const [currency, setCurrency] = useState<Currency>("CDF");
  const [selectedCity, setSelectedCity] = useState<"ALL" | EventCity>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("Tous");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredEvents = useMemo(() => {
    return MOCK_EVENTS.filter((event) => {
      if (selectedCity !== "ALL" && event.city !== selectedCity) return false;
      if (selectedCategory !== "Tous" && event.category !== selectedCategory) return false;
      if (
        searchQuery.trim() &&
        !event.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !event.venue_name.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [selectedCity, selectedCategory, searchQuery]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      {/* Hero Banner Éditorial */}
      <section className="border border-zinc-200 p-8 sm:p-14 dark:border-zinc-800">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-block border border-zinc-300 px-3 py-1 text-[10px] font-semibold tracking-[0.3em] text-zinc-600 uppercase dark:border-zinc-700 dark:text-zinc-400">
              BILLETTERIE OFFICIELLE • RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
            </span>
            <h1 className="mt-5 max-w-3xl text-3xl font-light tracking-tight sm:text-5xl">
              Concerts, Sports, Festivals &amp; Conférences en RDC.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Achetez vos billets en quelques secondes via Airtel Money, Vodacom
              M-Pesa ou Carte Bancaire Visa / Mastercard. Réception immédiate du
              QR Code signé par SMS, WhatsApp et E-Wallet.
            </p>
          </div>

          {/* Bascule globale de devise CDF / USD */}
          <div className="shrink-0">
            <span className="block text-[10px] font-semibold tracking-[0.25em] text-zinc-500 uppercase">
              Devise d&apos;affichage
            </span>
            <div className="mt-2 inline-grid grid-cols-2 border border-zinc-300 p-1 dark:border-zinc-700">
              <button
                type="button"
                onClick={() => setCurrency("CDF")}
                className={`cursor-pointer px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                  currency === "CDF"
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                CDF (FC)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`cursor-pointer px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                  currency === "USD"
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                USD ($)
              </button>
            </div>
          </div>
        </div>

        {/* Barre de Recherche & Filtres */}
        <div className="mt-10 space-y-4 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-6">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un artiste, un match, une salle (ex: Stade des Martyrs)..."
                className="w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 md:col-span-6">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer border px-3.5 py-2.5 text-xs font-medium tracking-wider uppercase transition ${
                      active
                        ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                        : "border-zinc-300 text-zinc-600 hover:border-zinc-950 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-white"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtres par ville RDC */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="mr-2 text-[11px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
              Ville :
            </span>
            {CITIES.map((c) => {
              const active = selectedCity === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setSelectedCity(c.value)}
                  className={`cursor-pointer border px-3 py-1.5 text-[11px] font-medium tracking-[0.15em] uppercase transition ${
                    active
                      ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                      : "border-zinc-200 text-zinc-500 hover:border-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-white"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Grille du Catalogue d'Événements */}
      <section className="mt-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
            Événements à l&apos;affiche ({filteredEvents.length})
          </h2>
          <Link
            href="/tickets"
            className="text-xs font-semibold tracking-[0.15em] uppercase underline underline-offset-4"
          >
            Consulter mon E-Wallet →
          </Link>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="border border-zinc-200 p-12 text-center dark:border-zinc-800">
            <p className="text-sm text-zinc-500">
              Aucun événement ne correspond à vos critères de recherche.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => {
              const lowestTier = event.ticket_tiers[0];
              const price = lowestTier
                ? currency === "CDF"
                  ? lowestTier.price_cdf
                  : lowestTier.price_usd
                : "0";
              const totalAvailable = event.ticket_tiers.reduce(
                (acc, t) => acc + t.available_quantity,
                0
              );
              const formattedDate = new Date(event.start_at).toLocaleDateString(
                "fr-CD",
                {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }
              );

              return (
                <Link
                  key={event.id}
                  href={`/events/${event.slug}`}
                  className="group flex flex-col justify-between border border-zinc-200 p-6 transition hover:border-zinc-950 dark:border-zinc-800 dark:hover:border-white"
                >
                  <div>
                    {/* Visuel Affiche Unsplash avec overlay éditorial */}
                    <div className="relative mb-5 flex h-52 flex-col justify-between overflow-hidden border border-zinc-200 bg-zinc-950 p-4 text-white dark:border-zinc-800">
                      {event.image && (
                        <>
                          <img
                            src={event.image}
                            alt={event.title}
                            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/50" />
                        </>
                      )}
                      <div className="relative z-10 flex items-center justify-between">
                        <span className="border border-white/40 bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.25em] uppercase backdrop-blur-xs">
                          {event.city}
                        </span>
                        <span className="bg-black/60 px-2.5 py-0.5 text-[10px] tracking-[0.2em] text-zinc-200 uppercase backdrop-blur-xs">
                          {event.category}
                        </span>
                      </div>
                      <div className="relative z-10">
                        <p className="font-mono text-xs text-zinc-300">
                          {formattedDate}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs tracking-[0.15em] text-white uppercase">
                          {event.venue_name}
                        </p>
                      </div>
                    </div>

                    <h3 className="text-lg font-medium tracking-tight group-hover:underline">
                      {event.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {event.venue_name} • {event.city}
                    </p>
                  </div>

                  <div className="mt-6 flex items-end justify-between border-t border-zinc-200 pt-4 dark:border-zinc-800">
                    <div>
                      <span className="block text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                        À partir de
                      </span>
                      <span className="text-base font-semibold">
                        {formatCurrency(price, currency)}
                      </span>
                    </div>
                    <span className="bg-zinc-950 px-3.5 py-2 text-[10px] font-semibold tracking-[0.2em] text-white uppercase transition group-hover:bg-white dark:bg-white dark:text-zinc-950">
                      Réserver ({totalAvailable})
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
