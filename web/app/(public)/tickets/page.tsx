"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MOCK_WALLET_TICKETS, MockWalletTicket } from "@/lib/mock-data";

export default function BuyerTicketsWalletPage() {
  const [tickets, setTickets] = useState<MockWalletTicket[]>(MOCK_WALLET_TICKETS);
  const [filter, setFilter] = useState<"ALL" | "VALID" | "USED">("ALL");

  // Modale de transfert sécurisé de billet
  const [transferTarget, setTransferTarget] = useState<MockWalletTicket | null>(
    null
  );
  const [recipientPhoneOrEmail, setRecipientPhoneOrEmail] = useState("+243 ");
  const [transferSuccess, setTransferSuccess] = useState<string | null>(null);

  const visibleTickets = tickets.filter((t) =>
    filter === "ALL" ? true : t.status === filter
  );

  function handleTransferSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!transferTarget) return;

    const newSignature =
      Math.random().toString(16).slice(2) +
      Math.random().toString(16).slice(2) +
      Math.random().toString(16).slice(2);

    setTickets((prev) =>
      prev.map((t) =>
        t.id === transferTarget.id
          ? {
              ...t,
              status: "TRANSFERRED",
              qr_signature: newSignature,
            }
          : t
      )
    );
    setTransferSuccess(
      `Le billet ${transferTarget.ticket_code} a été transféré à ${recipientPhoneOrEmail}. L'ancien QR Code a été invalidé et un nouveau QR Code HMAC-SHA256 a été envoyé.`
    );
    setTransferTarget(null);
    setRecipientPhoneOrEmail("+243 ");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-8 sm:flex-row sm:items-end dark:border-zinc-800">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
            Portefeuille Numérique (E-Wallet)
          </p>
          <h1 className="mt-2 text-3xl font-light tracking-tight">
            Mes Billets &amp; Commandes
          </h1>
        </div>

        <div className="flex gap-2">
          {(["ALL", "VALID", "USED"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`cursor-pointer border px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                filter === st
                  ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                  : "border-zinc-300 text-zinc-500 dark:border-zinc-700"
              }`}
            >
              {st === "ALL" ? "Tous" : st === "VALID" ? "Valides" : "Utilisés"}
            </button>
          ))}
        </div>
      </div>

      {transferSuccess && (
        <div className="mt-6 border border-zinc-950 bg-zinc-50 p-4 text-xs dark:border-white dark:bg-zinc-900">
          {transferSuccess}
        </div>
      )}

      {/* Liste des Billets */}
      <div className="mt-8 space-y-6">
        {visibleTickets.map((ticket) => (
          <div
            key={ticket.id}
            className="grid gap-6 border border-zinc-200 p-6 sm:grid-cols-12 dark:border-zinc-800"
          >
            <div className="flex flex-col justify-between space-y-4 sm:col-span-8">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.2em] uppercase ${
                      ticket.status === "VALID"
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                        : "border border-zinc-300 text-zinc-500 dark:border-zinc-700"
                    }`}
                  >
                    {ticket.status}
                  </span>
                  <span className="text-xs font-semibold tracking-[0.2em] text-zinc-400 uppercase">
                    {ticket.tier_name} • {ticket.price_paid}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-medium">
                  {ticket.event_title}
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  {ticket.event_venue} ({ticket.event_city}) •{" "}
                  {ticket.event_date}
                </p>
              </div>

              <div className="space-y-1 border-t border-zinc-200 pt-3 font-mono text-xs dark:border-zinc-800">
                <p>
                  CODE : <strong>{ticket.ticket_code}</strong> (Commande #
                  {ticket.order_id})
                </p>
                <p className="truncate text-[10px] text-zinc-400">
                  SIGNATURE HMAC : {ticket.qr_signature}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/orders/${ticket.order_id}/confirmation`}
                  className="border border-zinc-950 bg-zinc-950 px-4 py-2 text-xs font-semibold tracking-[0.15em] text-white uppercase dark:border-white dark:bg-white dark:text-zinc-950"
                >
                  Afficher QR &amp; PDF
                </Link>
                {ticket.status === "VALID" && (
                  <button
                    type="button"
                    onClick={() => {
                      setTransferTarget(ticket);
                      setTransferSuccess(null);
                    }}
                    className="cursor-pointer border border-zinc-300 px-4 py-2 text-xs font-semibold tracking-[0.15em] uppercase hover:border-zinc-950 dark:border-zinc-700 dark:hover:border-white"
                  >
                    Transférer à un proche
                  </button>
                )}
              </div>
            </div>

            {/* Aperçu QR Code */}
            <div className="flex flex-col items-center justify-center border-t border-zinc-200 pt-4 sm:col-span-4 sm:border-t-0 sm:border-l sm:pt-0 dark:border-zinc-800">
              <div className="border border-zinc-300 bg-white p-3 text-zinc-950">
                <svg
                  viewBox="0 0 100 100"
                  className="h-24 w-24"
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
                  <rect x="44" y="44" width="14" height="14" />
                  <rect x="64" y="64" width="20" height="20" />
                </svg>
              </div>
              <span className="mt-2 font-mono text-[10px] text-zinc-400">
                {ticket.ticket_code}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modale de Transfert Sécurisé de Billet */}
      {transferTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6">
          <div className="w-full max-w-md space-y-6 border border-zinc-200 bg-white p-8 text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.25em] text-zinc-400 uppercase">
                Anti-Fraude • Régénération HMAC-SHA256
              </p>
              <h3 className="mt-1 text-xl font-light">
                Transférer le billet {transferTarget.ticket_code}
              </h3>
              <p className="mt-2 text-xs text-zinc-500">
                L&apos;ancien QR Code sera immédiatement invalidé et un nouveau
                QR Code unique sera envoyé au destinataire.
              </p>
            </div>

            <form onSubmit={handleTransferSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
                  Téléphone (+243) ou E-mail du bénéficiaire
                </label>
                <input
                  type="text"
                  required
                  value={recipientPhoneOrEmail}
                  onChange={(e) => setRecipientPhoneOrEmail(e.target.value)}
                  placeholder="+243 81 000 0000 ou proche@email.com"
                  className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-zinc-950 dark:border-zinc-700 dark:focus:border-white"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTransferTarget(null)}
                  className="flex-1 cursor-pointer border border-zinc-300 py-3 text-xs font-semibold tracking-[0.15em] uppercase dark:border-zinc-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 cursor-pointer bg-zinc-950 py-3 text-xs font-semibold tracking-[0.15em] text-white uppercase dark:bg-white dark:text-zinc-950"
                >
                  Confirmer le transfert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
