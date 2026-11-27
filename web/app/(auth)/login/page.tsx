"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getPostAuthRedirectPath,
  loginWithPassword,
  OtpChannel,
  requestOtp,
  verifyOtp,
} from "@/lib/auth";

type AuthMethod = "OTP" | "PASSWORD";

export default function LoginPage() {
  const router = useRouter();
  const [method, setMethod] = useState<AuthMethod>("OTP");

  // État OTP Téléphone (+243)
  const [phoneNumber, setPhoneNumber] = useState("+243");
  const [channel, setChannel] = useState<OtpChannel>("SMS");
  const [otpStep, setOtpStep] = useState<"REQUEST" | "VERIFY">("REQUEST");
  const [otpCode, setOtpCode] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);

  // État Email / Mot de passe (Admin / Promoteur / Acheteur)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Feedback UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  async function handleRequestOtp(e: React.FormEvent) {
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
      setError(err instanceof Error ? err.message : "Erreur lors de l'envoi du code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const auth = await verifyOtp({
        phone_number: phoneNumber,
        code: otpCode.trim(),
      });
      router.push(getPostAuthRedirectPath(auth.user));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Code OTP invalide.");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const auth = await loginWithPassword({
        email: email.trim(),
        password,
      });
      router.push(getPostAuthRedirectPath(auth.user));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Identifiants incorrects.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium tracking-[0.3em] text-zinc-500 uppercase">
          Espace Membre &amp; Organisateur
        </p>
        <h1 className="mt-2 text-3xl font-light tracking-tight">Connexion</h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Connectez-vous par code OTP instantané (+243) ou avec votre adresse
          e-mail et mot de passe.
        </p>
      </div>

      {/* Sélecteur de mode d'authentification */}
      <div className="grid grid-cols-2 border border-zinc-200 p-1 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => {
            setMethod("OTP");
            setError(null);
          }}
          className={`cursor-pointer py-2.5 text-xs font-medium tracking-[0.15em] uppercase transition ${
            method === "OTP"
              ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
              : "text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
          }`}
        >
          Téléphone OTP (+243)
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod("PASSWORD");
            setError(null);
          }}
          className={`cursor-pointer py-2.5 text-xs font-medium tracking-[0.15em] uppercase transition ${
            method === "PASSWORD"
              ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
              : "text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
          }`}
        >
          E-mail &amp; Mot de passe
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
                title="Cliquer pour remplir automatiquement"
              >
                {debugOtp}
              </button>{" "}
              (cliquez pour pré-remplir)
            </p>
          )}
        </div>
      )}

      {/* MODE 1 : CONNEXION PAR TÉLÉPHONE + OTP */}
      {method === "OTP" && otpStep === "REQUEST" && (
        <form onSubmit={handleRequestOtp} className="space-y-5">
          <div>
            <label
              htmlFor="phone_number"
              className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
            >
              Numéro de téléphone
            </label>
            <input
              id="phone_number"
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+243 97 000 0000"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-zinc-950 dark:border-zinc-800 dark:focus:border-white"
            />
            <p className="mt-1.5 text-xs text-zinc-400">
              Format RDC (+243 97/99/81/82/83) ou format international (+254...).
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400">
              Canal de réception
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
                SMS Standard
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
            {loading ? "Envoi en cours..." : "Recevoir le code OTP"}
          </button>
        </form>
      )}

      {method === "OTP" && otpStep === "VERIFY" && (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="otp_code"
                className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
              >
                Code OTP à 6 chiffres
              </label>
              <button
                type="button"
                onClick={() => {
                  setOtpStep("REQUEST");
                  setOtpCode("");
                  setInfoMessage(null);
                  setDebugOtp(null);
                }}
                className="text-xs text-zinc-500 underline hover:text-zinc-950 dark:hover:text-white"
              >
                Modifier le numéro
              </button>
            </div>
            <input
              id="otp_code"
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
            {loading ? "Vérification..." : "Valider & Se connecter"}
          </button>
        </form>
      )}

      {/* MODE 2 : CONNEXION PAR EMAIL & MOT DE PASSE */}
      {method === "PASSWORD" && (
        <form onSubmit={handlePasswordLogin} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
            >
              Adresse e-mail (ou téléphone)
            </label>
            <input
              id="email"
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@zwabillet.cd"
              className="mt-2 w-full border border-zinc-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-zinc-950 dark:border-zinc-800 dark:focus:border-white"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-xs font-medium tracking-[0.2em] text-zinc-600 uppercase dark:text-zinc-400"
              >
                Mot de passe
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="cursor-pointer text-xs text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
              >
                {showPassword ? "Masquer" : "Afficher"}
              </button>
            </div>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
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
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      )}

      <div className="border-t border-zinc-200 pt-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
        Pas encore de compte ?{" "}
        <Link
          href="/register"
          className="font-semibold tracking-wider text-zinc-950 uppercase underline-offset-4 hover:underline dark:text-white"
        >
          Créer un compte
        </Link>
      </div>
    </div>
  );
}
