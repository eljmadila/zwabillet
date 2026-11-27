import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { MobileWalletTicket } from "@/services/mockData";
import { MoveRight } from "@/components/lucide-icons";

interface WalletScreenProps {
  tickets: MobileWalletTicket[];
  onSelectTicket: (ticket: MobileWalletTicket) => void;
}

/**
 * Écran Acheteur 4 : Portefeuille de Billets (E-Wallet) accessible 100% Hors-Ligne
 */
export function WalletScreen({ tickets, onSelectTicket }: WalletScreenProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [filter, setFilter] = useState<"ALL" | "VALID" | "USED">("ALL");

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    card: isDark ? "#121215" : "#fafafa",
  };

  const visibleTickets = tickets.filter((t) =>
    filter === "ALL" ? true : t.status === filter
  );

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.headerBlock}>
        <View style={[styles.offlinePill, { borderColor: theme.border }]}>
          <Text style={[styles.offlinePillText, { color: theme.fg }]}>
            ● CACHE LOCAL ACTIF • CONSULTABLE SANS INTERNET
          </Text>
        </View>
        <Text style={[styles.heading, { color: theme.fg }]}>
          Mon Portefeuille (E-Wallet)
        </Text>
        <Text style={[styles.subText, { color: theme.muted }]}>
          Présentez le QR Code signé HMAC-SHA256 à l&apos;entrée de la salle.
        </Text>
      </View>

      {/* Filtres */}
      <View style={styles.filterRow}>
        {(["ALL", "VALID", "USED"] as const).map((st) => {
          const active = filter === st;
          return (
            <Pressable
              key={st}
              onPress={() => setFilter(st)}
              style={[
                styles.filterBtn,
                {
                  borderColor: active ? theme.fg : theme.border,
                  backgroundColor: active ? theme.fg : "transparent",
                },
              ]}
            >
              <Text
                style={[
                  styles.filterBtnText,
                  { color: active ? theme.bg : theme.fg },
                ]}
              >
                {st === "ALL"
                  ? `TOUS (${tickets.length})`
                  : st === "VALID"
                  ? "VALIDES"
                  : "UTILISÉS"}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Cartes de Billets */}
      <View style={styles.list}>
        {visibleTickets.map((ticket) => (
          <Pressable
            key={ticket.id}
            onPress={() => onSelectTicket(ticket)}
            style={[
              styles.ticketCard,
              { borderColor: theme.border, backgroundColor: theme.card },
            ]}
          >
            <View style={styles.ticketTop}>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      ticket.status === "VALID" ? theme.fg : "transparent",
                    borderColor: theme.fg,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: ticket.status === "VALID" ? theme.bg : theme.fg },
                  ]}
                >
                  {ticket.status}
                </Text>
              </View>
              <Text style={[styles.tierText, { color: theme.muted }]}>
                {ticket.tier_name.toUpperCase()} • {ticket.price_label}
              </Text>
            </View>

            <Text style={[styles.eventTitle, { color: theme.fg }]}>
              {ticket.event_title}
            </Text>
            <Text style={[styles.venueText, { color: theme.muted }]}>
              {ticket.event_venue} ({ticket.event_city})
            </Text>
            <Text style={[styles.dateText, { color: theme.muted }]}>
              {ticket.event_date}
            </Text>

            <View
              style={[styles.ticketFooter, { borderTopColor: theme.border }]}
            >
              <Text style={[styles.codeText, { color: theme.fg }]}>
                {ticket.ticket_code}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Text style={[styles.openLink, { color: theme.fg }]}>
                  AFFICHER QR &amp; TRANSFERT
                </Text>
                <MoveRight size={14} color={theme.fg} />
              </View>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
    gap: 18,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  headerBlock: {
    gap: 6,
  },
  offlinePill: {
    alignSelf: "flex-start",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  offlinePillText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  heading: {
    fontSize: 26,
    fontWeight: "300",
    marginTop: 4,
  },
  subText: {
    fontSize: 12,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  filterBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  list: {
    gap: 14,
  },
  ticketCard: {
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  ticketTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  statusBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  tierText: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.2,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  venueText: {
    fontSize: 12,
  },
  dateText: {
    fontSize: 11,
  },
  ticketFooter: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  codeText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  openLink: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    textDecorationLine: "underline",
  },
});
