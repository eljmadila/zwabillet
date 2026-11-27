"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PaymentSelector } from "@/components/PaymentSelector";
import { formatCurrency } from "@/lib/api";
import { MOCK_EVENTS } from "@/lib/mock-data";
import { Currency, PaymentProvider } from "@/types";
import { FaArrowLeftLong } from "react-icons/fa6";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const eventSlug = searchParams.get("event") || MOCK_EVENTS[0].slug;
  const tierId = searchParams.get("tier") || "";
  const initialQty = parseInt(searchParams.get("qty") || "1", 10) || 1;
  const initialCurrency = (searchParams.get("currency") as Currency) || "CDF";

  const event =
    MOCK_EVENTS.find((e) => e.slug === eventSlug) || MOCK_EVENTS[0];
  const tier =
    event.ticket_tiers.find((t) => t.id === tierId) || event.ticket_tiers[0];

  const [currency, setCurrency] = useState<Currency>(initialCurrency);
  const [provider, setProvider] = useState<PaymentProvider>("AIRTEL");
  const [payerPhone, setPayerPhone] = useState("+243 97 ");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(600); // 10 minutes lock
  const [checkoutStep, setCheckoutStep] = useState<"FORM" | "USSD_WAIT">("FORM");

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const unitPrice = parseFloat(
    currency === "CDF" ? tier.price_cdf : tier.price_usd
  );
  const totalAmount = unitPrice * initialQty;

  function handleInitiatePayment(e: React.FormEvent) {
    e.preventDefault();
    setCheckoutStep("USSD_WAIT");
  }

  function handleSimulateWebhookSuccess() {
    router.push("/orders/ORD-2026-8841/confirmation");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      {/* Bandeau de verrouillage temporaire 10 minutes */}
      <div className="mb-8 flex flex-col items-start justify-between gap-4 border border-zinc-950 bg-zinc-950 px-6 py-4 text-white sm:flex-row sm:items-center dark:border-white dark:bg-white dark:text-zinc-950">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.25em] uppercase opacity-75">
            Réservation Temporaire Anti-Survente
          </p>
          <p className="text-sm font-medium">
            Vos {initialQty} billet(s) ({tier.name}) sont verrouillés dans le
            panier.
          </p>
        </div>
        <div className="font-mono text-2xl font-bold tracking-widest">
          {minutes}:{seconds}
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Formulaire Paiement ou Écran d'attente USSD Push */}
        <div className="space-y-8 lg:col-span-7">
          {checkoutStep === "FORM" ? (
            <form onSubmit={handleInitiatePayment} className="space-y-8">
              <div>
                <p className="text-xs font-medium tracking-[0.25em] text-zinc-500 uppercase">
                  Étape Finale
                </p>
                <h1 className="mt-1 text-2xl font-light sm:text-3xl">
                  Paiement Sécurisé
                </h1>
              </div>

              <PaymentSelector
                selectedProvider={provider}
                selectedCurrency={currency}
                onSelectProvider={setProvider}
                onSelectCurrency={setCurrency}
              />

              {/* Coordonnées Mobile Money ou Carte & Envoi multicanal */}
              <div className="space-y-5 border border-zinc-200 p-6 dark:border-zinc-800">
                <h3 className="text-xs font-semibold tracking-[0.2em] text-zinc-500 uppercase">
                  Coordonnées de Paiement &amp; Réception du Billet
                </h3>

                {provider !== "CARD" ? (
                  <div>
                    <label className="block text-xs font-medium tracking-[0.15em] uppercase">
                      Numéro {provider === "AIRTEL" ? "Airtel Money (+243 97/99)" : "Vodacom M-Pesa (+243 81/82/83)"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={payerPhone}
                      onChange={(e) => setPayerPhone(e.target.value)}
                      placeholder="+243 97 000 0000"
                      className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
                    />
                    <p className="mt-1.5 text-xs text-zinc-400">
                      Vous recevrez une notification USSD Push sur ce téléphone
                      pour saisir votre code PIN.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium tracking-[0.15em] uppercase">
                        Numéro de Carte (Visa / Mastercard 3D Secure)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="4532 •••• •••• 8891"
                        className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        required
                        placeholder="MM / AA"
                        className="border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="CVC"
                        className="border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
                      />
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium tracking-[0.15em] uppercase">
                      E-mail (pour billet PDF)
                    </label>
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="client@domaine.cd"
                      className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-[0.15em] uppercase">
                      Code Promotionnel
                    </label>
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Ex: KIN2026"
                      className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm uppercase outline-none focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer bg-zinc-950 py-4 text-xs font-semibold tracking-[0.25em] text-white uppercase transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Lancer le paiement de {formatCurrency(totalAmount, currency)}
              </button>
            </form>
          ) : (
            /* Écran d'attente de validation PIN USSD Push en temps réel */
            <div className="space-y-6 border border-zinc-200 p-8 text-center dark:border-zinc-800">
              <div className="mx-auto flex h-16 w-16 items-center justify-center border-2 border-zinc-950 font-mono text-lg font-bold dark:border-white">
                USSD
              </div>
              <span className="inline-block border border-zinc-300 px-3 py-1 text-[10px] font-semibold tracking-[0.25em] uppercase dark:border-zinc-700">
                En attente de confirmation opérateur ({provider})
              </span>
              <h2 className="text-2xl font-light">
                Vérifiez votre téléphone ({payerPhone})
              </h2>
              <p className="mx-auto max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                Une fenêtre <strong>USSD Push</strong> a été déclenchée sur
                votre téléphone. Saisissez votre code PIN{" "}
                <strong>{provider}</strong> pour valider la transaction de{" "}
                <strong>{formatCurrency(totalAmount, currency)}</strong>.
              </p>

              <div className="space-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={handleSimulateWebhookSuccess}
                  className="w-full cursor-pointer bg-zinc-950 py-3.5 text-xs font-semibold tracking-[0.25em] text-white uppercase transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
                >
                  [Simulation] Confirmer la réception du Webhook Opérateur →
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutStep("FORM")}
                  className="w-full cursor-pointer border border-zinc-300 py-3 text-xs font-semibold tracking-[0.2em] uppercase dark:border-zinc-700"
                >
                  Modifier le numéro ou le moyen de paiement
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Récapitulatif Commande */}
        <div className="lg:col-span-5">
          <div className="space-y-5 border border-zinc-200 p-6 dark:border-zinc-800">
            <h3 className="text-xs font-semibold tracking-[0.25em] text-zinc-500 uppercase">
              Récapitulatif de la Commande
            </h3>

            <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <p className="font-medium">{event.title}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {event.venue_name} • {event.city}
              </p>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">Catégorie</span>
                <span className="font-medium">{tier.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Quantité</span>
                <span className="font-mono">{initialQty}x</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Prix unitaire</span>
                <span>{formatCurrency(unitPrice, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Frais de service</span>
                <span>Inclus</span>
              </div>
            </div>

            <div className="flex items-baseline justify-between border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <span className="text-xs font-semibold tracking-[0.2em] uppercase">
                Total ({currency})
              </span>
              <span className="text-2xl font-bold">
                {formatCurrency(totalAmount, currency)}
              </span>
            </div>

            <Link
              href={`/events/${event.slug}`}
              className="flex items-center gap-2 text-center text-xs text-zinc-500 underline hover:text-zinc-950 dark:hover:text-white"
            >
              <FaArrowLeftLong /> Modifier la sélection de billets
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Chargement du tunnel d&apos;achat...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
