import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { MobileWalletTicket } from "@/services/mockData";
import { MoveLeft } from "@/components/lucide-icons";

interface TicketQrDetailScreenProps {
  ticket: MobileWalletTicket;
  onBack: () => void;
  onTransferTicket: (ticketId: string, recipient: string) => void;
}

/**
 * Grille matricielle déterministe pour représenter visuellement le QR Code signé HMAC-SHA256
 */
const QR_MATRIX = [
  [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0],
  [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1],
  [0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1],
  [1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0],
  [1, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0],
  [1, 0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1],
  [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1],
];

/**
 * Écran Acheteur 5 : Billet QR Code Plein Écran (HMAC-SHA256) & Transfert Sécurisé à un Proche
 */
export function TicketQrDetailScreen({
  ticket,
  onBack,
  onTransferTicket,
}: TicketQrDetailScreenProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [showTransferForm, setShowTransferForm] = useState(false);
  const [recipient, setRecipient] = useState("+243 ");
  const [feedback, setFeedback] = useState<string | null>(null);

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    card: isDark ? "#121215" : "#fafafa",
  };

  function handleConfirmTransfer() {
    if (!recipient.trim()) return;
    onTransferTicket(ticket.id, recipient.trim());
    setShowTransferForm(false);
    setFeedback(
      `Billet transféré à ${recipient.trim()}. L'ancien QR Code a été invalidé et une nouvelle signature HMAC-SHA256 a été générée.`
    );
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
          RETOUR À MON E-WALLET
        </Text>
      </Pressable>

      {feedback && (
        <View
          style={[
            styles.feedbackBox,
            { borderColor: theme.fg, backgroundColor: theme.card },
          ]}
        >
          <Text style={[styles.feedbackText, { color: theme.fg }]}>
            {feedback}
          </Text>
        </View>
      )}

      {/* Carte Billet Officiel avec QR Code Haute Luminosité */}
      <View
        style={[
          styles.ticketContainer,
          { borderColor: theme.border, backgroundColor: theme.card },
        ]}
      >
        <View style={styles.ticketHeader}>
          <Text style={[styles.cityTag, { color: theme.muted }]}>
            {ticket.event_city} • {ticket.tier_name.toUpperCase()}
          </Text>
          <Text style={[styles.eventTitle, { color: theme.fg }]}>
            {ticket.event_title}
          </Text>
          <Text style={[styles.metaText, { color: theme.muted }]}>
            {ticket.event_venue}
          </Text>
          <Text style={[styles.metaText, { color: theme.fg }]}>
            {ticket.event_date}
          </Text>
        </View>

        {/* Zone QR Code sur fond Blanc pur (contraste maximal pour caméra scanner) */}
        <View style={styles.qrWhiteCard}>
          <View style={styles.qrGrid}>
            {QR_MATRIX.map((row, rIdx) => (
              <View key={rIdx} style={styles.qrRow}>
                {row.map((cell, cIdx) => (
                  <View
                    key={cIdx}
                    style={[
                      styles.qrCell,
                      { backgroundColor: cell ? "#09090b" : "#ffffff" },
                    ]}
                  />
                ))}
              </View>
            ))}
          </View>
          <Text style={styles.qrCodeLabel}>{ticket.ticket_code}</Text>
          <Text style={styles.qrStatusLabel}>
            STATUT : {ticket.status} • TITULAIRE : {ticket.owner_name}
          </Text>
        </View>

        {/* Empreinte Cryptographique HMAC-SHA256 */}
        <View style={[styles.hmacBlock, { borderTopColor: theme.border }]}>
          <Text style={[styles.hmacLabel, { color: theme.muted }]}>
            SIGNATURE CRYPTOGRAPHIQUE HMAC-SHA256
          </Text>
          <Text
            style={[styles.hmacValue, { color: theme.fg }]}
            numberOfLines={1}
          >
            {ticket.qr_signature}
          </Text>
        </View>
      </View>

      {/* Actions : Télécharger PDF & Transférer à un proche */}
      {!showTransferForm ? (
        <View style={styles.actionGroup}>
          <Pressable
            onPress={() =>
              setFeedback(
                `Billet PDF (${ticket.ticket_code}.pdf) enregistré sur votre téléphone.`
              )
            }
            style={[styles.primaryBtn, { backgroundColor: theme.fg }]}
          >
            <Text style={[styles.primaryBtnText, { color: theme.bg }]}>
              TÉLÉCHARGER LE BILLET EN PDF
            </Text>
          </Pressable>

          {ticket.status === "VALID" && (
            <Pressable
              onPress={() => setShowTransferForm(true)}
              style={[styles.secondaryBtn, { borderColor: theme.fg }]}
            >
              <Text style={[styles.secondaryBtnText, { color: theme.fg }]}>
                TRANSFÉRER CE BILLET À UN PROCHE (+243)
              </Text>
            </Pressable>
          )}
        </View>
      ) : (
        <View
          style={[
            styles.transferBox,
            { borderColor: theme.border, backgroundColor: theme.card },
          ]}
        >
          <Text style={[styles.transferTitle, { color: theme.fg }]}>
            Transfert Sécurisé de Billet
          </Text>
          <Text style={[styles.transferDesc, { color: theme.muted }]}>
            L&apos;ancien QR Code sera automatiquement désactivé et un nouveau
            QR Code signé sera envoyé au bénéficiaire.
          </Text>

          <TextInput
            value={recipient}
            onChangeText={setRecipient}
            placeholder="+243 81 000 0000 ou email@proche.cd"
            placeholderTextColor={theme.muted}
            style={[
              styles.input,
              {
                color: theme.fg,
                borderColor: theme.border,
                backgroundColor: theme.bg,
              },
            ]}
          />

          <View style={styles.transferBtnRow}>
            <Pressable
              onPress={() => setShowTransferForm(false)}
              style={[styles.cancelBtn, { borderColor: theme.border }]}
            >
              <Text style={[styles.cancelBtnText, { color: theme.fg }]}>
                ANNULER
              </Text>
            </Pressable>
            <Pressable
              onPress={handleConfirmTransfer}
              style={[styles.confirmBtn, { backgroundColor: theme.fg }]}
            >
              <Text style={[styles.confirmBtnText, { color: theme.bg }]}>
                CONFIRMER TRANSFERT
              </Text>
            </Pressable>
          </View>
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
  feedbackBox: {
    borderWidth: 1,
    padding: 14,
  },
  feedbackText: {
    fontSize: 12,
    lineHeight: 18,
  },
  ticketContainer: {
    borderWidth: 1,
    padding: 20,
    gap: 18,
  },
  ticketHeader: {
    gap: 4,
  },
  cityTag: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: "500",
  },
  metaText: {
    fontSize: 12,
  },
  qrWhiteCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e4e4e7",
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 12,
  },
  qrGrid: {
    padding: 8,
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#09090b",
  },
  qrRow: {
    flexDirection: "row",
  },
  qrCell: {
    width: 12,
    height: 12,
  },
  qrCodeLabel: {
    color: "#09090b",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 2,
  },
  qrStatusLabel: {
    color: "#52525b",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  hmacBlock: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 4,
  },
  hmacLabel: {
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1.8,
  },
  hmacValue: {
    fontSize: 10,
  },
  actionGroup: {
    gap: 12,
  },
  primaryBtn: {
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryBtnText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  secondaryBtn: {
    borderWidth: 1,
    paddingVertical: 15,
    alignItems: "center",
  },
  secondaryBtnText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.8,
  },
  transferBox: {
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
  transferTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  transferDesc: {
    fontSize: 12,
    lineHeight: 18,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
  },
  transferBtnRow: {
    flexDirection: "row",
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  confirmBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
});
