import Constants from "expo-constants";
import { Platform } from "react-native";

/**
 * Détecte automatiquement l'URL du backend Django selon l'environnement :
 * - Variable EXPO_PUBLIC_API_URL si définie
 * - IP LAN de la machine hôte Expo (pour téléphone physique via Expo Go)
 * - 10.0.2.2:8000 pour l'émulateur Android standard
 * - localhost:8000 pour iOS Simulator / Web
 */
function resolveApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri && Platform.OS !== "web") {
    const hostIp = hostUri.split(":")[0];
    if (hostIp && hostIp !== "localhost" && hostIp !== "127.0.0.1") {
      return `http://${hostIp}:8000/api`;
    }
  }

  if (Platform.OS === "android") {
    return "http://10.0.2.2:8000/api";
  }

  return "http://localhost:8000/api";
}

export const API_URL = resolveApiBaseUrl();

function extractApiError(data: Record<string, unknown>, fallback: string): string {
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
      return val[0];
    }
    if (typeof val === "string") {
      return val;
    }
  }
  return fallback;
}

/**
 * Client API Mobile avec gestion des headers JWT
 */
export const apiClient = {
  baseUrl: API_URL,

  async get<T = any>(endpoint: string, token?: string | null): Promise<{ data: T }> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        extractApiError(json as Record<string, unknown>, `Erreur API (${response.status})`)
      );
    }
    return { data: json as T };
  },

  async post<T = any>(
    endpoint: string,
    body: unknown,
    token?: string | null
  ): Promise<{ data: T }> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        extractApiError(json as Record<string, unknown>, `Erreur API (${response.status})`)
      );
    }
    return { data: json as T };
  },
};
