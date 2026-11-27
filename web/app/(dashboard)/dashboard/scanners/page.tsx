"use client";

import React, { useState } from "react";

interface ScannerAgent {
  id: string;
  full_name: string;
  phone_number: string;
  gate: string;
  event_title: string;
  status: "ACTIVE" | "SYNCED";
}

export default function OrganizerScannersPage() {
  const [agents, setAgents] = useState<ScannerAgent[]>([
    {
      id: "scn-01",
      full_name: "Jean-Claude Mbala",
      phone_number: "+243 81 440 1122",
      gate: "Porte VIP Pelouse Or",
      event_title: "Fally Ipupa — Stade des Martyrs",
      status: "SYNCED",
    },
    {
      id: "scn-02",
      full_name: "Sarah Lukusa",
      phone_number: "+243 97 882 3300",
      gate: "Porte Gradin Nord A",
      event_title: "Fally Ipupa — Stade des Martyrs",
      status: "ACTIVE",
    },
  ]);

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("+243 ");
  const [gate, setGate] = useState("Porte Principale");
  const [password, setPassword] = useState("");

  function handleCreateAgent(e: React.FormEvent) {
    e.preventDefault();
    setAgents((prev) => [
      {
        id: `scn-${Date.now()}`,
        full_name: fullName,
        phone_number: phoneNumber,
        gate,
        event_title: "Fally Ipupa — Stade des Martyrs",
        status: "ACTIVE",
      },
      ...prev,
    ]);
    setFullName("");
    setPhoneNumber("+243 ");
    setPassword("");
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
          Contrôle d&apos;Accès Mobile (Offline-First)
        </p>
        <h1 className="mt-1 text-3xl font-light tracking-tight">
          Gestion des Agents Scanners
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Formulaire de création d'un compte temporaire SCANNER */}
        <form
          onSubmit={handleCreateAgent}
          className="space-y-5 border border-zinc-200 p-6 lg:col-span-5 dark:border-zinc-800"
        >
          <h2 className="text-xs font-semibold tracking-[0.2em] text-zinc-500 uppercase">
            Créer un Compte Agent de Sécurité
          </h2>

          <div>
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Nom complet de l&apos;agent
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex: Agent Porte B"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-zinc-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Téléphone de connexion (+243)
            </label>
            <input
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-zinc-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Porte / Zone affectée
            </label>
            <input
              type="text"
              required
              value={gate}
              onChange={(e) => setGate(e.target.value)}
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-zinc-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-[0.15em] uppercase">
              Mot de passe temporaire (App Mobile)
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-zinc-700"
            />
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer bg-zinc-950 py-3.5 text-xs font-semibold tracking-[0.2em] text-white uppercase dark:bg-white dark:text-zinc-950"
          >
            + Activer le Compte Scanner
          </button>
        </form>

        {/* Liste des agents affectés */}
        <div className="space-y-4 lg:col-span-7">
          <h2 className="text-xs font-semibold tracking-[0.2em] text-zinc-500 uppercase">
            Agents Affectés ({agents.length})
          </h2>

          <div className="divide-y divide-zinc-200 border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {agents.map((ag) => (
              <div
                key={ag.id}
                className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium">{ag.full_name}</p>
                  <p className="text-xs text-zinc-500">
                    {ag.phone_number} • {ag.gate}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    {ag.event_title}
                  </p>
                </div>
                <span className="border border-zinc-300 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] uppercase dark:border-zinc-700">
                  {ag.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
