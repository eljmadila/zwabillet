"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getPostAuthRedirectPath,
  OtpChannel,
  registerWithEmail,
  requestOtp,
  verifyOtp,
} from "@/lib/auth";

type RegisterMode = "OTP" | "EMAIL";

export default function RegisterPage() {
  const router = useRouter();
  const [mode, setMode] = useState<RegisterMode>("OTP");

  // Champs communs
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("+243");

  // Mode OTP (+243)
  const [channel, setChannel] = useState<OtpChannel>("SMS");
  const [otpStep, setOtpStep] = useState<"FORM" | "VERIFY">("FORM");
  const [otpCode, setOtpCode] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);

  // Mode Email & Mot de passe
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Feedback UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  async function handleStartOtpRegistration(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      const res = await requestOtp(phoneNumber, channel);
      setPhoneNumber(res.phone_number);
      setOtpStep("VERIFY");
      setInfoMessage(res.detail);
      setDebugOtp(res.debug_otp || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d'envoyer le code OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmOtpRegistration(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const auth = await verifyOtp({
        phone_number: phoneNumber,
        code: otpCode.trim(),
        full_name: fullName.trim(),
      });
      router.push(getPostAuthRedirectPath(auth.user));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Code OTP invalide.");
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailRegistration(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const cleanedPhone =
        phoneNumber.trim() && phoneNumber.trim() !== "+243"
          ? phoneNumber.trim()
          : undefined;
      const auth = await registerWithEmail({
        email: email.trim(),
        full_name: fullName.trim(),
        password,
        phone_number: cleanedPhone,
      });
      router.push(getPostAuthRedirectPath(auth.user));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium tracking-[0.3em] text-zinc-500 uppercase">
          Nouveau Compte ZwaBillet
        </p>
        <h1 className="mt-2 text-3xl font-light tracking-tight">Inscription</h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Créez votre compte acheteur ou promoteur pour réserver vos billets en
          USD et CDF.
        </p>
      </div>

      {/* Sélecteur de mode d'inscription */}
      <div className="grid grid-cols-2 border border-zinc-200 p-1 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => {
            setMode("OTP");
            setError(null);
          }}
          className={`cursor-pointer py-2.5 text-xs font-medium tracking-[0.15em] uppercase transition ${
            mode === "OTP"
              ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
              : "text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
          }`}
        >
          Rapide par OTP (+243)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("EMAIL");
            setError(null);
          }}
          className={`cursor-pointer py-2.5 text-xs font-medium tracking-[0.15em] uppercase transition ${
            mode === "EMAIL"
              ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
              : "text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
          }`}
        >
          Par E-mail
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="border border-red-500/40 bg-red-500/5 px-4 py-3 text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {infoMessage && (
        <div className="border border-zinc-300 bg-zinc-50 px-4 py-3 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <p>{infoMessage}</p>
          {debugOtp && (
            <p className="mt-1.5 font-mono text-xs font-semibold text-zinc-950 dark:text-white">
              [Mode Dev] Code OTP :{" "}
              <button
                type="button"
                onClick={() => setOtpCode(debugOtp)}
                className="underline"
              >
                {debugOtp}
              </button>{" "}
              (cliquez pour pré-remplir)
            </p>
          )}
        </div>
      )}

      {/* MODE 1 : INSCRIPTION PAR TÉLÉPHONE (+243 OTP) */}
      {mode === "OTP" && otpStep === "FORM" && (
        <form onSubmit={handleStartOtpRegistration} className="space-y-5">
          <div>
            <label
              htmlFor="otp_full_name"
              className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
            >
              Nom complet
            </label>
            <input
              id="otp_full_name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex: Patrick Kabongo"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-zinc-950 dark:border-zinc-800 dark:focus:border-white"
            />
          </div>

          <div>
            <label
              htmlFor="otp_phone"
              className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
            >
              Numéro de téléphone (+243)
            </label>
            <input
              id="otp_phone"
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+243 81 000 0000"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-zinc-950 dark:border-zinc-800 dark:focus:border-white"
            />
          </div>

          <div>
            <span className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400">
              Recevoir le code par
            </span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setChannel("SMS")}
                className={`cursor-pointer border py-2.5 text-xs font-medium tracking-wider uppercase transition ${
                  channel === "SMS"
                    ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                    : "border-zinc-300 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
                }`}
              >
                SMS
              </button>
              <button
                type="button"
                onClick={() => setChannel("WHATSAPP")}
                className={`cursor-pointer border py-2.5 text-xs font-medium tracking-wider uppercase transition ${
                  channel === "WHATSAPP"
                    ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                    : "border-zinc-300 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
                }`}
              >
                WhatsApp
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer bg-zinc-950 py-3.5 text-xs font-semibold tracking-[0.25em] text-white uppercase transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {loading ? "Envoi du code..." : "Continuer & Recevoir l'OTP"}
          </button>
        </form>
      )}

      {mode === "OTP" && otpStep === "VERIFY" && (
        <form onSubmit={handleConfirmOtpRegistration} className="space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="reg_otp_code"
                className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
              >
                Code OTP à 6 chiffres
              </label>
              <button
                type="button"
                onClick={() => {
                  setOtpStep("FORM");
                  setOtpCode("");
                  setInfoMessage(null);
                  setDebugOtp(null);
                }}
                className="text-xs text-zinc-500 underline hover:text-zinc-950 dark:hover:text-white"
              >
                Modifier les informations
              </button>
            </div>
            <input
              id="reg_otp_code"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-center font-mono text-xl tracking-[0.5em] outline-none transition focus:border-zinc-950 dark:border-zinc-800 dark:focus:border-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading || otpCode.length !== 6}
            className="w-full cursor-pointer bg-zinc-950 py-3.5 text-xs font-semibold tracking-[0.25em] text-white uppercase transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {loading ? "Création du compte..." : "Valider & Créer mon compte"}
          </button>
        </form>
      )}

      {/* MODE 2 : INSCRIPTION PAR EMAIL & MOT DE PASSE */}
      {mode === "EMAIL" && (
        <form onSubmit={handleEmailRegistration} className="space-y-5">
          <div>
            <label
              htmlFor="email_full_name"
              className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
            >
              Nom complet
            </label>
            <input
              id="email_full_name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex: Elyamine Madila"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-zinc-950 dark:border-zinc-800 dark:focus:border-white"
            />
          </div>

          <div>
            <label
              htmlFor="reg_email"
              className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
            >
              Adresse e-mail
            </label>
            <input
              id="reg_email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@domaine.com"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-zinc-950 dark:border-zinc-800 dark:focus:border-white"
            />
          </div>

          <div>
            <label
              htmlFor="reg_phone_opt"
              className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
            >
              Téléphone Mobile Money (optionnel)
            </label>
            <input
              id="reg_phone_opt"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+243 97 000 0000"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-zinc-950 dark:border-zinc-800 dark:focus:border-white"
            />
          </div>

          <div>
            <label
              htmlFor="reg_password"
              className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
            >
              Mot de passe (8 caractères min.)
            </label>
            <input
              id="reg_password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-zinc-950 dark:border-zinc-800 dark:focus:border-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer bg-zinc-950 py-3.5 text-xs font-semibold tracking-[0.25em] text-white uppercase transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {loading ? "Création en cours..." : "Créer mon compte"}
          </button>
        </form>
      )}

      <div className="border-t border-zinc-200 pt-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
        Vous avez déjà un compte ?{" "}
        <Link
          href="/login"
          className="font-semibold tracking-wider text-zinc-950 uppercase underline-offset-4 hover:underline dark:text-white"
        >
          Se connecter
        </Link>
      </div>
    </div>
  );
}
