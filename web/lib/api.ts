import { Currency } from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/**
 * Client API Serveur (Data Access Layer)
 */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Erreur API [${response.status}]: ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

/**
 * Formatage natif double devise RDC (USD & CDF - Franc Congolais)
 */
export function formatCurrency(
  amount: number | string,
  currency: Currency
): string {
  const numericAmount =
    typeof amount === "string" ? parseFloat(amount) : amount;

  if (currency === "CDF") {
    return `${new Intl.NumberFormat("fr-CD", {
      maximumFractionDigits: 0,
    }).format(numericAmount)} FC`;
  }

  return new Intl.NumberFormat("fr-CD", {
    style: "currency",
    currency: "USD",
  }).format(numericAmount);
}
