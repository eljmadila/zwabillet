"use client";

import React, { useState } from "react";

interface KycSubmission {
  id: string;
  company_name: string;
  rccm_number: string;
  contact_name: string;
  payout_phone: string;
  city: string;
  kyc_status: "PENDING" | "APPROVED" | "REJECTED";
}

export default function AdminKycValidationPage() {
  const [submissions, setSubmissions] = useState<KycSubmission[]>([
    {
      id: "kyc-01",
      company_name: "Kivu Live Productions SARL",
      rccm_number: "CD/GOM/RCCM/26-B-0081",
      contact_name: "Amani Bisimwa",
      payout_phone: "+243 99 410 2200",
      city: "GOMA",
      kyc_status: "PENDING",
    },
    {
      id: "kyc-02",
      company_name: "Katanga Sports & Events",
      rccm_number: "CD/LUB/RCCM/25-B-1190",
      contact_name: "Trésor Mulunda",
      payout_phone: "+243 81 700 5544",
      city: "LUBUMBASHI",
      kyc_status: "PENDING",
    },
    {
      id: "kyc-03",
      company_name: "KinEvents SARL",
      rccm_number: "CD/KIN/RCCM/26-B-00142",
      contact_name: "Patrick Kabongo",
      payout_phone: "+243 97 111 2233",
      city: "KINSHASA",
      kyc_status: "APPROVED",
    },
  ]);

  function updateStatus(id: string, kyc_status: "APPROVED" | "REJECTED") {
    setSubmissions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, kyc_status } : item))
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.3em] text-zinc-500 uppercase">
          Administration Générale ZwaBillet
        </p>
        <h1 className="mt-1 text-3xl font-light tracking-tight">
          Validation KYC des Organisateurs (RCCM &amp; ID Nationale)
        </h1>
      </div>

      <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold tracking-[0.2em] text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-900">
            <tr>
              <th className="px-6 py-4">Société &amp; Promoteur</th>
              <th className="px-6 py-4">Numéro RCCM</th>
              <th className="px-6 py-4">Ville &amp; Payout</th>
              <th className="px-6 py-4">Statut KYC</th>
              <th className="px-6 py-4 text-right">Décision Admin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {submissions.map((sub) => (
              <tr key={sub.id}>
                <td className="px-6 py-4">
                  <p className="font-medium">{sub.company_name}</p>
                  <p className="text-xs text-zinc-500">{sub.contact_name}</p>
                </td>
                <td className="px-6 py-4 font-mono text-xs">
                  {sub.rccm_number}
                </td>
                <td className="px-6 py-4 text-xs">
                  <p className="font-semibold">{sub.city}</p>
                  <p className="font-mono text-zinc-500">{sub.payout_phone}</p>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 text-[10px] font-semibold tracking-[0.15em] uppercase ${
                      sub.kyc_status === "APPROVED"
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                        : sub.kyc_status === "REJECTED"
                        ? "border border-red-500 text-red-600"
                        : "border border-zinc-400 text-zinc-600"
                    }`}
                  >
                    {sub.kyc_status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateStatus(sub.id, "APPROVED")}
                      className="cursor-pointer bg-zinc-950 px-3 py-1.5 text-xs font-semibold tracking-wider text-white uppercase dark:bg-white dark:text-zinc-950"
                    >
                      Approuver
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(sub.id, "REJECTED")}
                      className="cursor-pointer border border-zinc-300 px-3 py-1.5 text-xs font-semibold tracking-wider uppercase dark:border-zinc-700"
                    >
                      Rejeter
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
