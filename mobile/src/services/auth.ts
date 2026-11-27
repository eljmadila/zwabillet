import { apiClient } from "./api";

export type UserRole = "BUYER" | "ORGANIZER" | "SCANNER" | "ADMIN";
export type OtpChannel = "SMS" | "WHATSAPP";

export interface MobileUser {
  id: string;
  phone_number: string | null;
  email: string | null;
  full_name: string;
  role: UserRole;
  is_verified: boolean;
  created_at: string;
}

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
  user: MobileUser;
  is_new_user?: boolean;
}

/**
 * 1. Demande d'un code OTP à 6 chiffres par SMS ou WhatsApp (+243...)
 */
export async function requestMobileOtp(
  phone_number: string,
  channel: OtpChannel = "SMS"
): Promise<OtpRequestResponse> {
  const { data } = await apiClient.post<OtpRequestResponse>("/users/otp/request/", {
    phone_number,
    channel,
  });
  return data;
}

/**
 * 2. Vérification du code OTP et émission des tokens JWT
 */
export async function verifyMobileOtp(params: {
  phone_number: string;
  code: string;
  full_name?: string;
}): Promise<AuthTokenResponse> {
  const { data } = await apiClient.post<AuthTokenResponse>("/users/otp/verify/", params);
  return data;
}

/**
 * 3. Connexion par Email (ou Téléphone) + Mot de passe (Admin, Promoteur, Agent Scanner, Acheteur)
 */
export async function loginMobileWithPassword(params: {
  email: string;
  password: string;
}): Promise<AuthTokenResponse> {
  const { data } = await apiClient.post<AuthTokenResponse>("/users/login/", params);
  return data;
}

/**
 * 4. Inscription par Email + Mot de passe (+ téléphone Mobile Money optionnel)
 */
export async function registerMobileWithEmail(params: {
  email: string;
  full_name: string;
  password: string;
  phone_number?: string;
}): Promise<AuthTokenResponse> {
  const { data } = await apiClient.post<AuthTokenResponse>("/users/register/", params);
  return data;
}

/**
 * 5. Rafraîchissement du token JWT
 */
export async function refreshMobileToken(
  refresh: string
): Promise<{ access: string; refresh?: string }> {
  const { data } = await apiClient.post<{ access: string; refresh?: string }>(
    "/users/token/refresh/",
    { refresh }
  );
  return data;
}

/**
 * 6. Récupération du profil utilisateur connecté
 */
export async function fetchMobileProfile(accessToken: string): Promise<MobileUser> {
  const { data } = await apiClient.get<MobileUser>("/users/me/", accessToken);
  return data;
}
