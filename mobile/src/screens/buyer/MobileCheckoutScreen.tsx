import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import {
  formatMobileCurrency,
  MobileEvent,
  MobileTicketTier,
  MobileWalletTicket,
} from "@/services/mockData";
import { useAppStore } from "@/store/useAppStore";
import { MoveLeft, MoveRight } from "@/components/lucide-icons";

type PaymentProvider = "AIRTEL" | "MPESA" | "CARD";

interface MobileCheckoutScreenProps {
  event: MobileEvent;
  tier: MobileTicketTier;
  quantity: number;
  onBack: () => void;
  onPaymentSuccess: (newTicket: MobileWalletTicket) => void;
}

/**
 * Écran Acheteur 3 : Tunnel d'Achat Mobile Money (Airtel, M-Pesa, Carte) & Attente Validation PIN USSD Push
 */
export function MobileCheckoutScreen({
  event,
  tier,
  quantity,
  onBack,
  onPaymentSuccess,
}: MobileCheckoutScreenProps) {
  const { currency, setCurrency, user } = useAppStore();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [provider, setProvider] = useState<PaymentProvider>("AIRTEL");
  const [phone, setPhone] = useState(user?.phone_number || "+243 97 ");
  const [step, setStep] = useState<"FORM" | "USSD_PUSH">("FORM");
  const [secondsLeft, setSecondsLeft] = useState(600);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const unitPrice = currency === "CDF" ? tier.price_cdf : tier.price_usd;
  const totalAmount = unitPrice * quantity;

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    card: isDark ? "#121215" : "#fafafa",
  };

  function handleConfirmWebhook() {
    const codeSuffix = Math.floor(1000 + Math.random() * 9000);
    const issuedTicket: MobileWalletTicket = {
      id: `tkt-${codeSuffix}`,
      order_reference: `ORD-2026-${codeSuffix}`,
      ticket_code: `ZWA-${event.city.slice(0, 3)}-2026-${codeSuffix}`,
      qr_signature:
        "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
      status: "VALID",
      event_title: event.title,
      event_city: event.city,
      event_venue: event.venue_name,
      event_date: event.date_label,
      tier_name: tier.name,
      price_label: formatMobileCurrency(totalAmount, currency),
      owner_name: user?.full_name || "Acheteur ZwaBillet",
    };
    onPaymentSuccess(issuedTicket);
  }

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.scrollContent}
    >
      <Pressable
        onPress={onBack}
        style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
      >
        <MoveLeft size={14} color={theme.fg} />
        <Text style={[styles.backText, { color: theme.fg }]}>
          MODIFIER LES PLACES
        </Text>
      </Pressable>

      {/* Chronomètre Verrouillage Panier 10 Minutes */}
      <View style={[styles.lockBanner, { backgroundColor: theme.fg }]}>
        <View>
          <Text style={[styles.lockKicker, { color: theme.bg }]}>
            VERROUILLAGE ANTI-SURVENTE
          </Text>
          <Text style={[styles.lockTitle, { color: theme.bg }]}>
            {quantity}x {tier.name} réservé(s)
          </Text>
        </View>
        <Text style={[styles.lockTimer, { color: theme.bg }]}>
          {mins}:{secs}
        </Text>
      </View>

      {step === "FORM" ? (
        <View style={styles.section}>
          <Text style={[styles.heading, { color: theme.fg }]}>
            Paiement Mobile Money &amp; Carte
          </Text>

          {/* Choix de la devise */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.muted }]}>
              1. DEVISE DE FACTURATION
            </Text>
            <View style={styles.row}>
              {(["CDF", "USD"] as const).map((curr) => {
                const active = currency === curr;
                return (
                  <Pressable
                    key={curr}
                    onPress={() => setCurrency(curr)}
                    style={[
                      styles.choiceBtn,
                      {
                        borderColor: active ? theme.fg : theme.border,
                        backgroundColor: active ? theme.fg : "transparent",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceText,
                        { color: active ? theme.bg : theme.fg },
                      ]}
                    >
                      {curr === "CDF" ? "FRANC CONGOLAIS (CDF)" : "DOLLAR (USD)"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Choix de l'opérateur */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.muted }]}>
              2. OPÉRATEUR DE PAIEMENT RDC
            </Text>
            {(
              [
                { id: "AIRTEL", label: "AIRTEL MONEY RDC (+243 97 / 99)" },
                { id: "MPESA", label: "VODACOM M-PESA RDC (+243 81 / 82 / 83)" },
                { id: "CARD", label: "CARTE BANCAIRE (VISA / MASTERCARD 3DS)" },
              ] as { id: PaymentProvider; label: string }[]
            ).map((op) => {
              const active = provider === op.id;
              return (
                <Pressable
                  key={op.id}
                  onPress={() => setProvider(op.id)}
                  style={[
                    styles.providerBtn,
                    {
                      borderColor: active ? theme.fg : theme.border,
                      backgroundColor: active ? theme.fg : theme.card,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.providerText,
                      { color: active ? theme.bg : theme.fg },
                    ]}
                  >
                    {op.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Numéro Mobile Money */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.muted }]}>
              {provider === "CARD"
                ? "3. NUMÉRO DE CARTE VISA / MASTERCARD"
                : `3. NUMÉRO ${provider} POUR USSD PUSH`}
            </Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder={
                provider === "CARD" ? "4532 •••• •••• 8891" : "+243 97 000 0000"
              }
              placeholderTextColor={theme.muted}
              keyboardType="phone-pad"
              style={[
                styles.input,
                {
                  color: theme.fg,
                  borderColor: theme.border,
                  backgroundColor: theme.card,
                },
              ]}
            />
          </View>

          {/* Récapitulatif Total */}
          <View
            style={[
              styles.summaryCard,
              { borderColor: theme.border, backgroundColor: theme.card },
            ]}
          >
            <Text style={[styles.eventTitle, { color: theme.fg }]}>
              {event.title}
            </Text>
            <Text style={[styles.metaText, { color: theme.muted }]}>
              {quantity}x {tier.name} • {event.city}
            </Text>
            <View style={[styles.totalRow, { borderTopColor: theme.border }]}>
              <Text style={[styles.totalLabel, { color: theme.muted }]}>
                MONTANT TOTAL
              </Text>
              <Text style={[styles.totalValue, { color: theme.fg }]}>
                {formatMobileCurrency(totalAmount, currency)}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => setStep("USSD_PUSH")}
            style={[styles.payBtn, { backgroundColor: theme.fg }]}
          >
            <Text style={[styles.payBtnText, { color: theme.bg }]}>
              CONFIRMER &amp; LANCER USSD PUSH
            </Text>
          </Pressable>
        </View>
      ) : (
        /* Écran d'attente USSD Push en temps réel */
        <View
          style={[
            styles.ussdBox,
            { borderColor: theme.border, backgroundColor: theme.card },
          ]}
        >
          <ActivityIndicator size="large" color={theme.fg} />
          <Text style={[styles.ussdTag, { color: theme.muted }]}>
            ATTENTE VALIDATION PIN • {provider}
          </Text>
          <Text style={[styles.ussdTitle, { color: theme.fg }]}>
            Vérifiez votre téléphone ({phone})
          </Text>
          <Text style={[styles.ussdDesc, { color: theme.muted }]}>
            Saisissez votre code PIN Mobile Money dans la fenêtre USSD Push pour
            valider le paiement de{" "}
            {formatMobileCurrency(totalAmount, currency)}.
          </Text>

          <Pressable
            onPress={handleConfirmWebhook}
            style={[
              styles.payBtn,
              {
                backgroundColor: theme.fg,
                flexDirection: "row",
                justifyContent: "center",
                gap: 6,
              },
            ]}
          >
            <Text style={[styles.payBtnText, { color: theme.bg }]}>
              [SIMULATION] VALIDER LE PAIEMENT &amp; GÉNÉRER QR
            </Text>
            <MoveRight size={14} color={theme.bg} />
          </Pressable>

          <Pressable
            onPress={() => setStep("FORM")}
            style={[styles.cancelBtn, { borderColor: theme.border }]}
          >
            <Text style={[styles.cancelBtnText, { color: theme.fg }]}>
              CHANGER D&apos;OPÉRATEUR
            </Text>
          </Pressable>
        </View>
      )}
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
  backText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  lockBanner: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lockKicker: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
    opacity: 0.8,
  },
  lockTitle: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },
  lockTimer: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 2,
  },
  section: {
    gap: 18,
  },
  heading: {
    fontSize: 22,
    fontWeight: "300",
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 2,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  choiceBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  choiceText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  providerBtn: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  providerText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },
  summaryCard: {
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  metaText: {
    fontSize: 12,
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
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
    fontSize: 20,
    fontWeight: "700",
  },
  payBtn: {
    paddingVertical: 16,
    alignItems: "center",
    width: "100%",
  },
  payBtnText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  ussdBox: {
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 14,
  },
  ussdTag: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  ussdTitle: {
    fontSize: 20,
    fontWeight: "400",
    textAlign: "center",
  },
  ussdDesc: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  cancelBtn: {
    borderWidth: 1,
    paddingVertical: 12,
    width: "100%",
    alignItems: "center",
  },
  cancelBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
});
