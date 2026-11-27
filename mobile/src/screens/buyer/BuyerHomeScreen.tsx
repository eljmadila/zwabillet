import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import {
  EventCity,
  formatMobileCurrency,
  MOBILE_EVENTS,
  MobileEvent,
} from "@/services/mockData";
import { useAppStore } from "@/store/useAppStore";
import { MoveRight } from "@/components/lucide-icons";

const CITIES: { label: string; value: "ALL" | EventCity }[] = [
  { label: "TOUTES", value: "ALL" },
  { label: "KINSHASA", value: "KINSHASA" },
  { label: "LUBUMBASHI", value: "LUBUMBASHI" },
  { label: "GOMA", value: "GOMA" },
  { label: "BUKAVU", value: "BUKAVU" },
  { label: "KOLWEZI", value: "KOLWEZI" },
  { label: "KISANGANI", value: "KISANGANI" },
];

const CATEGORIES = ["Tous", "Concert", "Football", "Festival", "Conférence", "Culture"];

interface BuyerHomeScreenProps {
  onSelectEvent: (event: MobileEvent) => void;
  onOpenWallet?: () => void;
}

/**
 * Écran Acheteur 1 : Découverte & Catalogue d'Événements RDC (Kinshasa, Lubumbashi, Goma, Bukavu, Kolwezi, Kisangani)
 */
export function BuyerHomeScreen({
  onSelectEvent,
  onOpenWallet,
}: BuyerHomeScreenProps) {
  const { currency, setCurrency } = useAppStore();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [selectedCity, setSelectedCity] = useState<"ALL" | EventCity>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("Tous");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    card: isDark ? "#121215" : "#fafafa",
  };

  const filteredEvents = useMemo(() => {
    return MOBILE_EVENTS.filter((evt) => {
      if (selectedCity !== "ALL" && evt.city !== selectedCity) return false;
      if (selectedCategory !== "Tous" && evt.category !== selectedCategory)
        return false;
      if (
        searchQuery.trim() &&
        !evt.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !evt.venue_name.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [selectedCity, selectedCategory, searchQuery]);

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Top Bar : Marque & Bascule Devise CDF / USD */}
      <View style={[styles.topBar, { borderBottomColor: theme.border }]}>
        <View>
          <Text style={[styles.wordmark, { color: theme.fg }]}>ZWABILLET</Text>
          <Text style={[styles.subText, { color: theme.muted }]}>
            BILLETTERIE OFFICIELLE • RDC
          </Text>
        </View>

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

      {/* Recherche */}
      <View style={styles.searchSection}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Rechercher un concert, match, salle..."
          placeholderTextColor={theme.muted}
          style={[
            styles.searchInput,
            {
              color: theme.fg,
              borderColor: theme.border,
              backgroundColor: theme.card,
            },
          ]}
        />
      </View>

      {/* Filtres Horizontaux par Ville RDC */}
      <View style={styles.filterGroup}>
        <Text style={[styles.filterLabel, { color: theme.muted }]}>
          VILLES RDC
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CITIES.map((c) => {
            const active = selectedCity === c.value;
            return (
              <Pressable
                key={c.value}
                onPress={() => setSelectedCity(c.value)}
                style={[
                  styles.chip,
                  {
                    borderColor: active ? theme.fg : theme.border,
                    backgroundColor: active ? theme.fg : "transparent",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? theme.bg : theme.fg },
                  ]}
                >
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Filtres Horizontaux par Catégorie */}
      <View style={styles.filterGroup}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.chip,
                  {
                    borderColor: active ? theme.fg : theme.border,
                    backgroundColor: active ? theme.fg : "transparent",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? theme.bg : theme.muted },
                  ]}
                >
                  {cat.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Liste des Événements */}
      <View style={styles.listHeader}>
        <Text style={[styles.sectionTitle, { color: theme.muted }]}>
          ÉVÉNEMENTS À L&apos;AFFICHE ({filteredEvents.length})
        </Text>
        {onOpenWallet && (
          <Pressable
            onPress={onOpenWallet}
            style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
          >
            <Text style={[styles.walletLink, { color: theme.fg }]}>
              MON E-WALLET
            </Text>
            <MoveRight size={14} color={theme.fg} />
          </Pressable>
        )}
      </View>

      <View style={styles.cardsContainer}>
        {filteredEvents.map((event) => {
          const lowestTier = event.ticket_tiers[0];
          const price =
            currency === "CDF" ? lowestTier.price_cdf : lowestTier.price_usd;
          const totalRemaining = event.ticket_tiers.reduce(
            (sum, t) => sum + t.available_quantity,
            0
          );

          return (
            <Pressable
              key={event.id}
              onPress={() => onSelectEvent(event)}
              style={[
                styles.eventCard,
                { borderColor: theme.border, backgroundColor: theme.card },
              ]}
            >
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: event.image }}
                  style={styles.eventImage}
                  resizeMode="cover"
                />
                <View style={styles.imageOverlay}>
                  <View style={styles.badgeRow}>
                    <View style={styles.cityBadge}>
                      <Text style={styles.cityBadgeText}>{event.city}</Text>
                    </View>
                    <View style={styles.catBadge}>
                      <Text style={styles.catBadgeText}>
                        {event.category.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.cardBody}>
                <Text style={[styles.dateText, { color: theme.muted }]}>
                  {event.date_label}
                </Text>
                <Text style={[styles.eventTitle, { color: theme.fg }]}>
                  {event.title}
                </Text>
                <Text style={[styles.venueText, { color: theme.muted }]}>
                  {event.venue_name}
                </Text>

                <View
                  style={[styles.cardFooter, { borderTopColor: theme.border }]}
                >
                  <View>
                    <Text style={[styles.fromLabel, { color: theme.muted }]}>
                      À PARTIR DE
                    </Text>
                    <Text style={[styles.priceValue, { color: theme.fg }]}>
                      {formatMobileCurrency(price, currency)}
                    </Text>
                  </View>
                  <View style={[styles.buyBtn, { backgroundColor: theme.fg }]}>
                    <Text style={[styles.buyBtnText, { color: theme.bg }]}>
                      RÉSERVER ({totalRemaining})
                    </Text>
                  </View>
                </View>
              </View>
            </Pressable>
          );
        })}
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
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingBottom: 14,
  },
  wordmark: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 5,
  },
  subText: {
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 2,
  },
  currencySwitch: {
    flexDirection: "row",
    borderWidth: 1,
    padding: 2,
  },
  currencyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  currencyBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  searchSection: {
    marginTop: 2,
  },
  searchInput: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
  },
  filterGroup: {
    gap: 8,
  },
  filterLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 2,
  },
  chipRow: {
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 2,
  },
  walletLink: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    textDecorationLine: "none",
  },
  cardsContainer: {
    gap: 18,
  },
  eventCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  imageWrapper: {
    height: 175,
    width: "100%",
    position: "relative",
    backgroundColor: "#09090b",
  },
  eventImage: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
  },
  badgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cityBadge: {
    backgroundColor: "rgba(9, 9, 11, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  cityBadgeText: {
    color: "#ffffff",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
  },
  catBadge: {
    backgroundColor: "rgba(9, 9, 11, 0.85)",
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  catBadgeText: {
    color: "#e4e4e7",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  cardBody: {
    padding: 16,
    gap: 6,
  },
  dateText: {
    fontSize: 11,
    fontWeight: "500",
  },
  eventTitle: {
    fontSize: 17,
    fontWeight: "500",
  },
  venueText: {
    fontSize: 12,
  },
  cardFooter: {
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fromLabel: {
    fontSize: 9,
    letterSpacing: 1.5,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 2,
  },
  buyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  buyBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
});
