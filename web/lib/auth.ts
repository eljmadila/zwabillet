import { User } from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export type OtpChannel = "SMS" | "WHATSAPP";

export interface OtpRequestResponse {
  detail: string;
  phone_number: string;
  channel: OtpChannel;
  expires_at: string;
  debug_otp?: string;
}

export interface AuthTokenResponse {
  access: string;
  refresh: string;
  user: User;
  is_new_user?: boolean;
}

function extractErrorMessage(data: Record<string, unknown>, fallback: string): string {
  if (typeof data?.detail === "string") return data.detail;
  if (Array.isArray(data?.detail) && typeof data.detail[0] === "string") {
    return data.detail[0];
  }
  if (Array.isArray(data?.non_field_errors) && typeof data.non_field_errors[0] === "string") {
    return data.non_field_errors[0];
  }
  for (const key of Object.keys(data || {})) {
    const val = data[key];
    if (Array.isArray(val) && typeof val[0] === "string") {
      return `${val[0]}`;
    }
    if (typeof val === "string") {
      return val;
    }
  }
  return fallback;
}

async function persistSessionCookies(payload: AuthTokenResponse): Promise<void> {
  if (typeof window !== "undefined") {
    localStorage.setItem("zwabillet_user", JSON.stringify(payload.user));
    localStorage.setItem("zwabillet_access", payload.access);
  }
  await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      access: payload.access,
      refresh: payload.refresh,
      user: payload.user,
    }),
  });
}

/**
 * 1. Demande d'un code OTP à 6 chiffres par SMS ou WhatsApp (+243...)
 */
export async function requestOtp(
  phone_number: string,
  channel: OtpChannel = "SMS"
): Promise<OtpRequestResponse> {
  const res = await fetch(`${API_BASE_URL}/users/otp/request/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone_number, channel }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Impossible d'envoyer le code OTP."));
  }
  return data as OtpRequestResponse;
}

/**
 * 2. Vérification du code OTP et connexion/inscription automatique
 */
export async function verifyOtp(params: {
  phone_number: string;
  code: string;
  full_name?: string;
}): Promise<AuthTokenResponse> {
  const res = await fetch(`${API_BASE_URL}/users/otp/verify/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Code OTP invalide ou expiré."));
  }

  const authData = data as AuthTokenResponse;
  await persistSessionCookies(authData);
  return authData;
}

/**
 * 3. Connexion par Email (ou Téléphone) + Mot de passe (Admin / Promoteur / Acheteur)
 */
export async function loginWithPassword(params: {
  email: string;
  password: string;
}): Promise<AuthTokenResponse> {
  const res = await fetch(`${API_BASE_URL}/users/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      extractErrorMessage(data, "Identifiants (e-mail ou mot de passe) incorrects.")
    );
  }

  const authData = data as AuthTokenResponse;
  await persistSessionCookies(authData);
  return authData;
}

/**
 * 4. Inscription par Email + Mot de passe (+ téléphone optionnel)
 */
export async function registerWithEmail(params: {
  email: string;
  full_name: string;
  password: string;
  phone_number?: string;
}): Promise<AuthTokenResponse> {
  const res = await fetch(`${API_BASE_URL}/users/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Erreur lors de la création du compte."));
  }

  const authData = data as AuthTokenResponse;
  await persistSessionCookies(authData);
  return authData;
}

/**
 * 5. Déconnexion et suppression des cookies HttpOnly
 */
export async function logoutUser(): Promise<void> {
  if (typeof window !== "undefined") {
    localStorage.removeItem("zwabillet_user");
    localStorage.removeItem("zwabillet_access");
  }
  await fetch("/api/auth", { method: "DELETE" });
}

/**
 * Redirection selon le rôle RBAC de l'utilisateur
 */
export function getPostAuthRedirectPath(user: User, nextUrl?: string | null): string {
  if (nextUrl && nextUrl.startsWith("/")) {
    return nextUrl;
  }
  if (user.role === "ADMIN" || user.role === "ORGANIZER") {
    return "/dashboard";
  }
  return "/";
}
