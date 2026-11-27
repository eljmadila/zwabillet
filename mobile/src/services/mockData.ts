import { Currency } from "@/store/useAppStore";

export type EventCity =
  | "KINSHASA"
  | "LUBUMBASHI"
  | "GOMA"
  | "BUKAVU"
  | "KOLWEZI"
  | "KISANGANI";

export interface MobileTicketTier {
  id: string;
  event_id: string;
  name: string;
  price_usd: number;
  price_cdf: number;
  total_quantity: number;
  sold_quantity: number;
  available_quantity: number;
  max_per_order: number;
}

export interface MobileEvent {
  id: string;
  title: string;
  slug: string;
  image: string;
  category: "Concert" | "Football" | "Festival" | "Conférence" | "Culture";
  city: EventCity;
  venue_name: string;
  date_label: string;
  gps_label: string;
  ticket_tiers: MobileTicketTier[];
}

export interface MobileWalletTicket {
  id: string;
  order_reference: string;
  ticket_code: string;
  qr_signature: string;
  status: "VALID" | "USED" | "TRANSFERRED";
  event_title: string;
  event_city: EventCity;
  event_venue: string;
  event_date: string;
  tier_name: string;
  price_label: string;
  owner_name: string;
}

export interface MobileScanRecord {
  id: string;
  ticket_code: string;
  attendee_name: string;
  tier_name: string;
  result: "VALID" | "ALREADY_USED" | "INVALID";
  scanned_at: string;
  gate: string;
  latency_ms: number;
  synced: boolean;
}

export function formatMobileCurrency(amount: number, currency: Currency): string {
  if (currency === "CDF") {
    return `${Math.round(amount).toLocaleString("fr-FR")} FC`;
  }
  return `$${amount.toFixed(2)}`;
}

export const MOBILE_EVENTS: MobileEvent[] = [
  {
    id: "evt-001",
    title: "Fally Ipupa — Formule Stade des Martyrs",
    slug: "fally-ipupa-stade-des-martyrs",
    image:
      "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1000&q=80",
    category: "Concert",
    city: "KINSHASA",
    venue_name: "Stade des Martyrs de la Pentecôte",
    date_label: "Sam. 19 Déc. 2026 • 18:00",
    gps_label: "-4.3317, 15.3081",
    ticket_tiers: [
      {
        id: "tier-001",
        event_id: "evt-001",
        name: "Standard Gradin",
        price_usd: 10,
        price_cdf: 28500,
        total_quantity: 25000,
        sold_quantity: 18520,
        available_quantity: 6480,
        max_per_order: 6,
      },
      {
        id: "tier-002",
        event_id: "evt-001",
        name: "VIP Pelouse Or",
        price_usd: 50,
        price_cdf: 142500,
        total_quantity: 3000,
        sold_quantity: 2480,
        available_quantity: 520,
        max_per_order: 4,
      },
      {
        id: "tier-003",
        event_id: "evt-001",
        name: "VVIP Salon Présidentiel",
        price_usd: 150,
        price_cdf: 427500,
        total_quantity: 300,
        sold_quantity: 265,
        available_quantity: 35,
        max_per_order: 2,
      },
    ],
  },
  {
    id: "evt-002",
    title: "Classico RDC : TP Mazembe vs AS Vita Club",
    slug: "tp-mazembe-vs-as-vita-club",
    image:
      "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1000&q=80",
    category: "Football",
    city: "LUBUMBASHI",
    venue_name: "Stade TP Mazembe de Kamalondo",
    date_label: "Dim. 06 Déc. 2026 • 15:30",
    gps_label: "-11.6789, 27.4856",
    ticket_tiers: [
      {
        id: "tier-004",
        event_id: "evt-002",
        name: "Tribune Latérale",
        price_usd: 5,
        price_cdf: 14000,
        total_quantity: 12000,
        sold_quantity: 9850,
        available_quantity: 2150,
        max_per_order: 5,
      },
      {
        id: "tier-005",
        event_id: "evt-002",
        name: "Tribune d'Honneur VIP",
        price_usd: 25,
        price_cdf: 71000,
        total_quantity: 1500,
        sold_quantity: 1135,
        available_quantity: 365,
        max_per_order: 4,
      },
    ],
  },
  {
    id: "evt-003",
    title: "Festival Amani — Édition Paix & Musique",
    slug: "festival-amani-goma",
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=80",
    category: "Festival",
    city: "GOMA",
    venue_name: "Collège Mwanga — Esplanade du Lac Kivu",
    date_label: "14–16 Fév. 2027 • 12:00",
    gps_label: "-1.6771, 29.2285",
    ticket_tiers: [
      {
        id: "tier-006",
        event_id: "evt-003",
        name: "Pass 1 Jour Standard",
        price_usd: 3,
        price_cdf: 8500,
        total_quantity: 10000,
        sold_quantity: 4240,
        available_quantity: 5760,
        max_per_order: 8,
      },
      {
        id: "tier-007",
        event_id: "evt-003",
        name: "Pass 3 Jours VIP Backstage",
        price_usd: 35,
        price_cdf: 99500,
        total_quantity: 800,
        sold_quantity: 520,
        available_quantity: 280,
        max_per_order: 4,
      },
    ],
  },
  {
    id: "evt-004",
    title: "Forum Minier & Tech du Lualaba 2026",
    slug: "forum-minier-tech-kolwezi",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80",
    category: "Conférence",
    city: "KOLWEZI",
    venue_name: "Kampi ya Boma Convention Center",
    date_label: "Ven. 11 Déc. 2026 • 09:00",
    gps_label: "-10.7148, 25.4667",
    ticket_tiers: [
      {
        id: "tier-008",
        event_id: "evt-004",
        name: "Accès Délégué Standard",
        price_usd: 100,
        price_cdf: 285000,
        total_quantity: 600,
        sold_quantity: 418,
        available_quantity: 182,
        max_per_order: 5,
      },
      {
        id: "tier-009",
        event_id: "evt-004",
        name: "Loge Exécutive & Gala",
        price_usd: 350,
        price_cdf: 997500,
        total_quantity: 120,
        sold_quantity: 97,
        available_quantity: 23,
        max_per_order: 2,
      },
    ],
  },
  {
    id: "evt-005",
    title: "Gala Symphonique du Lac — Bukavu",
    slug: "gala-symphonique-bukavu",
    image:
      "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1000&q=80",
    category: "Culture",
    city: "BUKAVU",
    venue_name: "Hôtel Panorama — Presqu'île de Muhumba",
    date_label: "Dim. 27 Déc. 2026 • 19:00",
    gps_label: "-2.4908, 28.8619",
    ticket_tiers: [
      {
        id: "tier-010",
        event_id: "evt-005",
        name: "Entrée Standard",
        price_usd: 20,
        price_cdf: 57000,
        total_quantity: 500,
        sold_quantity: 320,
        available_quantity: 180,
        max_per_order: 4,
      },
      {
        id: "tier-011",
        event_id: "evt-005",
        name: "Table VIP Vue Lac",
        price_usd: 80,
        price_cdf: 228000,
        total_quantity: 80,
        sold_quantity: 64,
        available_quantity: 16,
        max_per_order: 4,
      },
    ],
  },
  {
    id: "evt-006",
    title: "Festival International du Fleuve Congo",
    slug: "festival-fleuve-congo-kisangani",
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=80",
    category: "Festival",
    city: "KISANGANI",
    venue_name: "Espace Culturel Wagenia",
    date_label: "Sam. 10 Jan. 2027 • 16:00",
    gps_label: "0.5153, 25.1910",
    ticket_tiers: [
      {
        id: "tier-012",
        event_id: "evt-006",
        name: "Billet Standard",
        price_usd: 8,
        price_cdf: 22800,
        total_quantity: 4000,
        sold_quantity: 1870,
        available_quantity: 2130,
        max_per_order: 6,
      },
    ],
  },
];

export const INITIAL_MOBILE_TICKETS: MobileWalletTicket[] = [
  {
    id: "tkt-9901",
    order_reference: "ORD-2026-8841",
    ticket_code: "ZWA-KIN-2026-9901",
    qr_signature: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    status: "VALID",
    event_title: "Fally Ipupa — Formule Stade des Martyrs",
    event_city: "KINSHASA",
    event_venue: "Stade des Martyrs de la Pentecôte",
    event_date: "19 Déc. 2026 • 18:00",
    tier_name: "VIP Pelouse Or",
    price_label: "142 500 FC",
    owner_name: "Patrick Kabongo",
  },
  {
    id: "tkt-9902",
    order_reference: "ORD-2026-8841",
    ticket_code: "ZWA-KIN-2026-9902",
    qr_signature: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
    status: "VALID",
    event_title: "Fally Ipupa — Formule Stade des Martyrs",
    event_city: "KINSHASA",
    event_venue: "Stade des Martyrs de la Pentecôte",
    event_date: "19 Déc. 2026 • 18:00",
    tier_name: "VIP Pelouse Or",
    price_label: "142 500 FC",
    owner_name: "Patrick Kabongo",
  },
  {
    id: "tkt-7410",
    order_reference: "ORD-2026-7102",
    ticket_code: "ZWA-LUB-2026-7410",
    qr_signature: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
    status: "USED",
    event_title: "Classico RDC : TP Mazembe vs AS Vita Club",
    event_city: "LUBUMBASHI",
    event_venue: "Stade TP Mazembe de Kamalondo",
    event_date: "06 Déc. 2026 • 15:30",
    tier_name: "Tribune d'Honneur VIP",
    price_label: "$25.00",
    owner_name: "Patrick Kabongo",
  },
];

export const INITIAL_SCAN_RECORDS: MobileScanRecord[] = [
  {
    id: "scan-101",
    ticket_code: "ZWA-KIN-2026-9901",
    attendee_name: "Patrick Kabongo",
    tier_name: "VIP Pelouse Or",
    result: "VALID",
    scanned_at: "18:04:12",
    gate: "Porte VIP Pelouse Or",
    latency_ms: 118,
    synced: false,
  },
  {
    id: "scan-102",
    ticket_code: "ZWA-KIN-2026-4410",
    attendee_name: "Chantal Mbuyi",
    tier_name: "Standard Gradin",
    result: "ALREADY_USED",
    scanned_at: "18:06:49",
    gate: "Porte VIP Pelouse Or",
    latency_ms: 94,
    synced: false,
  },
  {
    id: "scan-103",
    ticket_code: "ZWA-KIN-2026-8812",
    attendee_name: "Serge Ilunga",
    tier_name: "Standard Gradin",
    result: "VALID",
    scanned_at: "17:58:20",
    gate: "Porte VIP Pelouse Or",
    latency_ms: 132,
    synced: true,
  },
];
