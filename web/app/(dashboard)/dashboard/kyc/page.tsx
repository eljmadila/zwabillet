"use client";

import React, { useState } from "react";

export default function OrganizerKycPage() {
  const [companyName, setCompanyName] = useState("KinEvents SARL");
  const [rccmNumber, setRccmNumber] = useState("CD/KIN/RCCM/26-B-00142");
  const [nationalId, setNationalId] = useState("ID-NAT-01-G4700-N88210K");
  const [payoutPhone, setPayoutPhone] = useState("+243 97 111 2233");
  const [bankName, setBankName] = useState("Rawbank RDC");
  const [ibanOrAccount, setIbanOrAccount] = useState("05100-00142889001-84 USD");
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
            Conformité Légale RDC
          </p>
          <h1 className="mt-1 text-3xl font-light tracking-tight">
            Dossier KYC &amp; Coordonnées Marchand
          </h1>
        </div>
        <span className="bg-zinc-950 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.25em] text-white uppercase dark:bg-white dark:text-zinc-950">
          STATUT KYC : APPROVED
        </span>
      </div>

      {saved && (
        <div className="border border-zinc-950 bg-zinc-50 p-4 text-xs dark:border-white dark:bg-zinc-900">
          Dossier légal et coordonnées de reversement mis à jour avec succès.
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-6 border border-zinc-200 p-6 sm:p-8 dark:border-zinc-800"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Raison Sociale / Nom de l&apos;Entreprise
            </label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none dark:border-zinc-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Numéro RCCM
            </label>
            <input
              type="text"
              required
              value={rccmNumber}
              onChange={(e) => setRccmNumber(e.target.value)}
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none dark:border-zinc-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Identification Nationale (ID Nat.)
            </label>
            <input
              type="text"
              required
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value)}
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none dark:border-zinc-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Téléphone Marchand Mobile Money (+243)
            </label>
            <input
              type="tel"
              required
              value={payoutPhone}
              onChange={(e) => setPayoutPhone(e.target.value)}
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none dark:border-zinc-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Banque Commerciale (Rawbank, EquityBCDC...)
            </label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none dark:border-zinc-700"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              RIB / Numéro de Compte Bancaire (USD / CDF)
            </label>
            <input
              type="text"
              value={ibanOrAccount}
              onChange={(e) => setIbanOrAccount(e.target.value)}
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none dark:border-zinc-700"
            />
          </div>
        </div>

        <button
          type="submit"
          className="cursor-pointer bg-zinc-950 px-8 py-3.5 text-xs font-semibold tracking-[0.2em] text-white uppercase dark:bg-white dark:text-zinc-950"
        >
          Mettre à jour le dossier KYC
        </button>
      </form>
    </div>
  );
}
