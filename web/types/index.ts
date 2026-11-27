export type Currency = "USD" | "CDF";

export type UserRole = "BUYER" | "ORGANIZER" | "SCANNER" | "ADMIN";

export type EventCity =
  | "KINSHASA"
  | "LUBUMBASHI"
  | "GOMA"
  | "BUKAVU"
  | "KOLWEZI"
  | "KISANGANI";

export interface User {
  id: string;
  phone_number: string;
  email: string | null;
  full_name: string;
  role: UserRole;
  is_verified: boolean;
  created_at: string;
}

export interface OrganizerProfile {
  id: string;
  user_id: string;
  company_name: string;
  rccm_number: string;
  kyc_status: "PENDING" | "APPROVED" | "REJECTED";
  payout_phone: string;
  bank_details: Record<string, unknown>;
}

export interface TicketTier {
  id: string;
  event_id: string;
  name: string;
  price_usd: string;
  price_cdf: string;
  total_quantity: number;
  sold_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  max_per_order: number;
}

export interface Event {
  id: string;
  organizer_id: string;
  title: string;
  slug: string;
  image: string | null;
  category: string;
  city: EventCity;
  venue_name: string;
  latitude: number | null;
  longitude: number | null;
  start_at: string;
  end_at: string;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
  ticket_tiers: TicketTier[];
}

export interface Order {
  id: string;
  order_reference: string;
  buyer_id: string;
  event_id: string;
  currency: Currency;
  total_amount: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "REFUNDED";
  expires_at: string;
}

export type PaymentProvider = "AIRTEL" | "MPESA" | "CARD";

export interface Payment {
  id: string;
  order_id: string;
  provider: PaymentProvider;
  provider_tx_id: string;
  payer_phone_or_mask: string;
  amount: string;
  currency: Currency;
  status: "INITIATED" | "SUCCESS" | "FAILED";
}

export interface Ticket {
  id: string;
  order_id: string;
  tier_id: string;
  owner_id: string;
  ticket_code: string;
  qr_signature: string;
  status: "VALID" | "USED" | "TRANSFERRED" | "CANCELLED";
  scanned_at: string | null;
  scanned_by: string | null;
}

export interface ScanLog {
  id: string;
  ticket_id: string;
  scanner_id: string;
  device_id: string;
  result: "VALID" | "ALREADY_USED" | "INVALID";
  scanned_at_device: string;
  synced_at: string;
}
