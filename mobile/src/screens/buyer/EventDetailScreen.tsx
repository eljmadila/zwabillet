import React, { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import {
  formatMobileCurrency,
  MobileEvent,
  MobileTicketTier,
} from "@/services/mockData";
import { useAppStore } from "@/store/useAppStore";
import { MoveLeft } from "@/components/lucide-icons";

interface EventDetailScreenProps {
  event: MobileEvent;
  onBack: () => void;
  onProceedToCheckout: (params: {
    event: MobileEvent;
    tier: MobileTicketTier;
    quantity: number;
  }) => void;
}

/**
 * Écran Acheteur 2 : Détail d'un Événement & Sélection des Catégories de Billets (Standard, VIP, VVIP)
 */
export function EventDetailScreen({
  event,
  onBack,
  onProceedToCheckout,
}: EventDetailScreenProps) {
  const { currency, setCurrency } = useAppStore();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [selectedTierId, setSelectedTierId] = useState<string>(
    event.ticket_tiers[0]?.id || ""
  );
  const [quantity, setQuantity] = useState<number>(1);

  const selectedTier =
    event.ticket_tiers.find((t) => t.id === selectedTierId) ||
    event.ticket_tiers[0];

  const unitPrice =
    currency === "CDF" ? selectedTier.price_cdf : selectedTier.price_usd;
  const totalAmount = unitPrice * quantity;

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    card: isDark ? "#121215" : "#fafafa",
  };

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Header Navigation + Bascule CDF / USD */}
      <View style={styles.headerRow}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <MoveLeft size={14} color={theme.fg} />
          <Text style={[styles.backText, { color: theme.fg }]}>CATALOGUE</Text>
        </Pressable>

        <View style={[styles.currencySwitch, { borderColor: theme.border }]}>
          {(["CDF", "USD"] as const).map((curr) => {
            const active = currency === curr;
            return (
              <Pressable
                key={curr}
                onPress={() => setCurrency(curr)}
                style={[
                  styles.currencyBtn,
                  active && { backgroundColor: theme.fg },
                ]}
              >
                <Text
                  style={[
                    styles.currencyBtnText,
                    { color: active ? theme.bg : theme.muted },
                  ]}
                >
                  {curr}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Affiche de l'événement */}
      <View style={styles.heroBanner}>
        <Image
          source={{ uri: event.image }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroOverlay}>
          <Text style={styles.heroCity}>
            {event.city} • {event.category.toUpperCase()}
          </Text>
          <Text style={styles.heroTitle}>{event.title}</Text>
          <Text style={styles.heroDate}>{event.date_label}</Text>
        </View>
      </View>

      {/* Infos Lieu & GPS */}
      <View
        style={[
          styles.infoCard,
          { borderColor: theme.border, backgroundColor: theme.card },
        ]}
      >
        <View style={styles.infoCol}>
          <Text style={[styles.infoLabel, { color: theme.muted }]}>
            SALLE &amp; LIEU
          </Text>
          <Text style={[styles.infoValue, { color: theme.fg }]}>
            {event.venue_name}
          </Text>
        </View>
        <View style={styles.infoCol}>
          <Text style={[styles.infoLabel, { color: theme.muted }]}>
            VILLE / GPS
          </Text>
          <Text style={[styles.infoValue, { color: theme.fg }]}>
            {event.city} ({event.gps_label})
          </Text>
        </View>
      </View>

      {/* Sélection des Catégories de Billets */}
      <View style={styles.tierSection}>
        <Text style={[styles.sectionTitle, { color: theme.muted }]}>
          CHOISISSEZ VOTRE CATÉGORIE DE BILLET
        </Text>

        {event.ticket_tiers.map((tier) => {
          const isSelected = tier.id === selectedTier.id;
          const tierPrice =
            currency === "CDF" ? tier.price_cdf : tier.price_usd;

          return (
            <Pressable
              key={tier.id}
              onPress={() => {
                setSelectedTierId(tier.id);
                setQuantity(1);
              }}
              style={[
                styles.tierCard,
                {
                  borderColor: isSelected ? theme.fg : theme.border,
                  backgroundColor: isSelected ? theme.fg : theme.card,
                },
              ]}
            >
              <View style={styles.tierHeader}>
                <Text
                  style={[
                    styles.tierName,
                    { color: isSelected ? theme.bg : theme.fg },
                  ]}
                >
                  {tier.name.toUpperCase()}
                </Text>
                <Text
                  style={[
                    styles.tierPrice,
                    { color: isSelected ? theme.bg : theme.fg },
                  ]}
                >
                  {formatMobileCurrency(tierPrice, currency)}
                </Text>
              </View>
              <View style={styles.tierMeta}>
                <Text
                  style={[
                    styles.tierMetaText,
                    { color: isSelected ? theme.bg : theme.muted },
                  ]}
                >
                  Stock disponible : {tier.available_quantity} places
                </Text>
                <Text
                  style={[
                    styles.tierMetaText,
                    { color: isSelected ? theme.bg : theme.muted },
                  ]}
                >
                  Max {tier.max_per_order}/achat
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Quantité & Total */}
      <View
        style={[
          styles.summaryBox,
          { borderColor: theme.border, backgroundColor: theme.card },
        ]}
      >
        <View style={styles.qtyRow}>
          <Text style={[styles.qtyLabel, { color: theme.fg }]}>QUANTITÉ</Text>
          <View style={[styles.stepper, { borderColor: theme.border }]}>
            <Pressable
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              style={styles.stepBtn}
            >
              <Text style={[styles.stepBtnText, { color: theme.fg }]}>−</Text>
            </Pressable>
            <Text style={[styles.qtyValue, { color: theme.fg }]}>
              {quantity}
            </Text>
            <Pressable
              onPress={() =>
                setQuantity((q) => Math.min(selectedTier.max_per_order, q + 1))
              }
              style={styles.stepBtn}
            >
              <Text style={[styles.stepBtnText, { color: theme.fg }]}>+</Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.totalRow, { borderTopColor: theme.border }]}>
          <Text style={[styles.totalLabel, { color: theme.muted }]}>
            TOTAL À PAYER
          </Text>
          <Text style={[styles.totalValue, { color: theme.fg }]}>
            {formatMobileCurrency(totalAmount, currency)}
          </Text>
        </View>

        <Pressable
          onPress={() =>
            onProceedToCheckout({
              event,
              tier: selectedTier,
              quantity,
            })
          }
          style={[styles.checkoutBtn, { backgroundColor: theme.fg }]}
        >
          <Text style={[styles.checkoutBtnText, { color: theme.bg }]}>
            RÉSERVER &amp; PAYER (VERROUILLAGE 10 MIN)
          </Text>
        </Pressable>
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backBtn: {
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  backText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  currencySwitch: {
    flexDirection: "row",
    borderWidth: 1,
    padding: 2,
  },
  currencyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  currencyBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  heroBanner: {
    height: 220,
    width: "100%",
    position: "relative",
    backgroundColor: "#09090b",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(9, 9, 11, 0.55)",
    justifyContent: "flex-end",
    padding: 18,
    gap: 4,
  },
  heroCity: {
    color: "#e4e4e7",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2.5,
  },
  heroTitle: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "400",
  },
  heroDate: {
    color: "#d4d4d8",
    fontSize: 12,
  },
  infoCard: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  infoCol: {
    gap: 2,
  },
  infoLabel: {
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 2,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "500",
  },
  tierSection: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 2,
  },
  tierCard: {
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  tierHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tierName: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  tierPrice: {
    fontSize: 16,
    fontWeight: "700",
  },
  tierMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  tierMetaText: {
    fontSize: 11,
  },
  summaryBox: {
    borderWidth: 1,
    padding: 18,
    gap: 16,
  },
  qtyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  qtyLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
  },
  stepBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  stepBtnText: {
    fontSize: 16,
    fontWeight: "700",
  },
  qtyValue: {
    paddingHorizontal: 14,
    fontSize: 14,
    fontWeight: "700",
  },
  totalRow: {
    borderTopWidth: 1,
    paddingTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  totalLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 2,
  },
  totalValue: {
    fontSize: 22,
    fontWeight: "700",
  },
  checkoutBtn: {
    paddingVertical: 15,
    alignItems: "center",
  },
  checkoutBtnText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
});
