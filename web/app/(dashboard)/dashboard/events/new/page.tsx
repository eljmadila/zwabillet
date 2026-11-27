"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { EventCity } from "@/types";

interface TierDraft {
  name: string;
  price_usd: string;
  price_cdf: string;
  total_quantity: string;
  max_per_order: string;
}

const CITIES: EventCity[] = [
  "KINSHASA",
  "LUBUMBASHI",
  "GOMA",
  "BUKAVU",
  "KOLWEZI",
  "KISANGANI",
];

export default function CreateEventPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Concert");
  const [city, setCity] = useState<EventCity>("KINSHASA");
  const [venueName, setVenueName] = useState("");
  const [startAt, setStartAt] = useState("2026-12-25T18:00");
  const [endAt, setEndAt] = useState("2026-12-25T23:30");
  const [promoCode, setPromoCode] = useState("");

  const [tiers, setTiers] = useState<TierDraft[]>([
    {
      name: "Standard",
      price_usd: "10.00",
      price_cdf: "28500",
      total_quantity: "1000",
      max_per_order: "5",
    },
    {
      name: "VIP",
      price_usd: "50.00",
      price_cdf: "142500",
      total_quantity: "200",
      max_per_order: "4",
    },
  ]);

  function addTier() {
    setTiers((prev) => [
      ...prev,
      {
        name: "VVIP / Loge",
        price_usd: "120.00",
        price_cdf: "342000",
        total_quantity: "50",
        max_per_order: "2",
      },
    ]);
  }

  function removeTier(index: number) {
    setTiers((prev) => prev.filter((_, i) => i !== index));
  }

  function updateTier(index: number, field: keyof TierDraft, value: string) {
    setTiers((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push("/dashboard/events");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
          Nouvel Événement
        </p>
        <h1 className="mt-1 text-3xl font-light tracking-tight">
          Création &amp; Configuration des Quotas
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Informations Générales */}
        <section className="space-y-5 border border-zinc-200 p-6 sm:p-8 dark:border-zinc-800">
          <h2 className="text-xs font-semibold tracking-[0.25em] text-zinc-500 uppercase">
            1. Informations Générales &amp; Affiche
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
                Titre de l&apos;événement
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Grand Concert Indépendance — Stade des Martyrs"
                className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
                Ville (RDC)
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value as EventCity)}
                className="mt-2 w-full border border-zinc-300 bg-white px-4 py-3 text-sm outline-none dark:border-zinc-700 dark:bg-zinc-950"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
                Catégorie
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 w-full border border-zinc-300 bg-white px-4 py-3 text-sm outline-none dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="Concert">Concert</option>
                <option value="Football">Football / Sport</option>
                <option value="Festival">Festival</option>
                <option value="Conférence">Conférence</option>
                <option value="Culture">Théâtre / Cinéma / Culture</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
                Nom de la salle / Stade / Lieu
              </label>
              <input
                type="text"
                required
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                placeholder="Ex: Pullman Kinshasa Grand Hôtel"
                className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
                Ouverture des portes
              </label>
              <input
                type="datetime-local"
                required
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
                className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none dark:border-zinc-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
                Clôture de l&apos;événement
              </label>
              <input
                type="datetime-local"
                required
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
                className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none dark:border-zinc-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
                Affiche de l&apos;événement (Image Pillow / Upload)
              </label>
              <input
                type="file"
                accept="image/*"
                className="mt-2 w-full border border-dashed border-zinc-300 p-4 text-xs dark:border-zinc-700"
              />
            </div>
          </div>
        </section>

        {/* Paliers Tarifaires & Quotas (Double devise USD / CDF) */}
        <section className="space-y-5 border border-zinc-200 p-6 sm:p-8 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold tracking-[0.25em] text-zinc-500 uppercase">
              2. Catégories de Billets &amp; Quotas (USD &amp; CDF)
            </h2>
            <button
              type="button"
              onClick={addTier}
              className="cursor-pointer border border-zinc-950 px-3 py-1.5 text-xs font-semibold tracking-wider uppercase dark:border-white"
            >
              + Ajouter un Palier
            </button>
          </div>

          <div className="space-y-4">
            {tiers.map((tier, idx) => (
              <div
                key={idx}
                className="grid gap-4 border border-zinc-200 p-4 sm:grid-cols-12 dark:border-zinc-800"
              >
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-semibold uppercase">
                    Nom (Standard, VIP...)
                  </label>
                  <input
                    type="text"
                    required
                    value={tier.name}
                    onChange={(e) => updateTier(idx, "name", e.target.value)}
                    className="mt-1 w-full border border-zinc-300 bg-transparent px-3 py-2 text-xs dark:border-zinc-700"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-semibold uppercase">
                    Prix USD ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={tier.price_usd}
                    onChange={(e) =>
                      updateTier(idx, "price_usd", e.target.value)
                    }
                    className="mt-1 w-full border border-zinc-300 bg-transparent px-3 py-2 text-xs dark:border-zinc-700"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-semibold uppercase">
                    Prix CDF (FC)
                  </label>
                  <input
                    type="number"
                    required
                    value={tier.price_cdf}
                    onChange={(e) =>
                      updateTier(idx, "price_cdf", e.target.value)
                    }
                    className="mt-1 w-full border border-zinc-300 bg-transparent px-3 py-2 text-xs dark:border-zinc-700"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-semibold uppercase">
                    Quota Total
                  </label>
                  <input
                    type="number"
                    required
                    value={tier.total_quantity}
                    onChange={(e) =>
                      updateTier(idx, "total_quantity", e.target.value)
                    }
                    className="mt-1 w-full border border-zinc-300 bg-transparent px-3 py-2 text-xs dark:border-zinc-700"
                  />
                </div>
                <div className="flex items-end justify-between sm:col-span-2">
                  <div className="w-full">
                    <label className="block text-[10px] font-semibold uppercase">
                      Max/Achat
                    </label>
                    <input
                      type="number"
                      required
                      value={tier.max_per_order}
                      onChange={(e) =>
                        updateTier(idx, "max_per_order", e.target.value)
                      }
                      className="mt-1 w-full border border-zinc-300 bg-transparent px-3 py-2 text-xs dark:border-zinc-700"
                    />
                  </div>
                  {tiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTier(idx)}
                      className="ml-2 cursor-pointer px-2 py-2 text-xs text-red-500"
                      title="Supprimer ce palier"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Code Promotionnel Optionnel (Ex: EARLY10)
            </label>
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="EARLY10 (-10%)"
              className="mt-2 max-w-xs border border-zinc-300 bg-transparent px-4 py-2.5 text-xs uppercase outline-none dark:border-zinc-700"
            />
          </div>
        </section>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => router.push("/dashboard/events")}
            className="cursor-pointer border border-zinc-300 px-6 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase dark:border-zinc-700"
          >
            Enregistrer Brouillon
          </button>
          <button
            type="submit"
            className="cursor-pointer bg-zinc-950 px-8 py-3.5 text-xs font-semibold tracking-[0.2em] text-white uppercase dark:bg-white dark:text-zinc-950"
          >
            Publier l&apos;Événement
          </button>
        </div>
      </form>
    </div>
  );
}
