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
import { MobileEvent, MobileScanRecord } from "@/services/mockData";
import { useAppStore } from "@/store/useAppStore";
import { MoveLeft, MoveRight } from "@/components/lucide-icons";

interface ScannerScreenProps {
  event?: MobileEvent;
  gate?: string;
  onBack?: () => void;
  onRecordScan?: (record: MobileScanRecord) => void;
  onOpenHistory?: () => void;
}

/**
 * Écran Contrôleur 2 : Mode Scanner Caméra Haute Vitesse (< 300ms) avec Retour Visuel Immédiat :
 * - VERT (#16a34a) : Billet Valide (Signature HMAC-SHA256 vérifiée)
 * - ROUGE (#dc2626) : Déjà Scanné (ALREADY_USED) ou Faux / Mauvais Événement (INVALID)
 */
export function ScannerScreen({
  event,
  gate = "Porte VIP Pelouse Or",
  onBack,
  onRecordScan,
  onOpenHistory,
}: ScannerScreenProps) {
  const { isOffline } = useAppStore();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [lastScan, setLastScan] = useState<MobileScanRecord | null>(null);
  const [manualCode, setManualCode] = useState("");

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    card: isDark ? "#121215" : "#fafafa",
  };

  function triggerSimulatedScan(resultType: "VALID" | "ALREADY_USED" | "INVALID") {
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

    const record: MobileScanRecord =
      resultType === "VALID"
        ? {
            id: `scan-${Date.now()}`,
            ticket_code:
              manualCode.trim() ||
              `ZWA-KIN-2026-${Math.floor(1000 + Math.random() * 8999)}`,
            attendee_name: "Jean-Luc Bemba",
            tier_name: "VIP Pelouse Or",
            result: "VALID",
            scanned_at: timeLabel,
            gate,
            latency_ms: 112,
            synced: !isOffline,
          }
        : resultType === "ALREADY_USED"
        ? {
            id: `scan-${Date.now()}`,
            ticket_code: manualCode.trim() || "ZWA-KIN-2026-9901",
            attendee_name: "Patrick Kabongo (Déjà entré à 18:04)",
            tier_name: "VIP Pelouse Or",
            result: "ALREADY_USED",
            scanned_at: timeLabel,
            gate,
            latency_ms: 88,
            synced: !isOffline,
          }
        : {
            id: `scan-${Date.now()}`,
            ticket_code: manualCode.trim() || "FAKE-QR-00921",
            attendee_name: "Signature HMAC-SHA256 Invalide",
            tier_name: "Inconnu",
            result: "INVALID",
            scanned_at: timeLabel,
            gate,
            latency_ms: 74,
            synced: !isOffline,
          };

    setLastScan(record);
    setManualCode("");
    onRecordScan?.(record);
  }

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Barre supérieure */}
      <View style={styles.headerRow}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
          >
            <MoveLeft size={14} color={theme.fg} />
            <Text style={[styles.backText, { color: theme.fg }]}>
              CONFIGURATION PORTE
            </Text>
          </Pressable>
        ) : (
          <Text style={[styles.backText, { color: theme.fg }]}>
            MODE CONTRÔLEUR QR
          </Text>
        )}

        <Text style={[styles.gateLabel, { color: theme.muted }]}>
          {gate.toUpperCase()} • {isOffline ? "OFFLINE" : "ONLINE"}
        </Text>
      </View>

      {/* Viseur Caméra QR Haute Vitesse */}
      <View style={styles.cameraViewfinder}>
        <View style={styles.cameraTopMeta}>
          <Text style={styles.cameraEventText}>
            {event?.title || "Fally Ipupa — Stade des Martyrs"}
          </Text>
          <Text style={styles.cameraSpeedBadge}>HMAC-SHA256 • &lt; 300 MS</Text>
        </View>

        <View style={styles.reticleBox}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
          <View style={styles.laserLine} />
        </View>

        <Text style={styles.cameraHint}>
          Placez le QR Code du billet dans le cadre de lecture
        </Text>
      </View>

      {/* Retour Visuel Immédiat (Vert : Valide / Rouge : Déjà scanné ou Faux) */}
      {lastScan && (
        <View
          style={[
            styles.resultBanner,
            {
              backgroundColor:
                lastScan.result === "VALID" ? "#15803d" : "#b91c1c",
            },
          ]}
        >
          <View style={styles.resultTopRow}>
            <Text style={styles.resultHeadline}>
              {lastScan.result === "VALID"
                ? "✓ BILLET VALIDE — ENTRÉE AUTORISÉE"
                : lastScan.result === "ALREADY_USED"
                ? "✕ ALERTE : BILLET DÉJÀ SCANNÉ"
                : "✕ REFUSÉ : FAUX QR CODE / INVALIDE"}
            </Text>
            <Text style={styles.latencyText}>{lastScan.latency_ms} ms</Text>
          </View>
          <Text style={styles.resultCode}>
            CODE : {lastScan.ticket_code} • {lastScan.tier_name.toUpperCase()}
          </Text>
          <Text style={styles.resultOwner}>
            {lastScan.attendee_name} • Scanné à {lastScan.scanned_at}
          </Text>
        </View>
      )}

      {/* Boutons de test rapide du Scanner Haute Vitesse */}
      <View style={styles.simSection}>
        <Text style={[styles.sectionTitle, { color: theme.muted }]}>
          SIMULATION DE LECTURE CAMÉRA (VALIDATION LOCALE)
        </Text>

        <Pressable
          onPress={() => triggerSimulatedScan("VALID")}
          style={[styles.simBtn, { backgroundColor: "#15803d" }]}
        >
          <Text style={styles.simBtnText}>
            SIMULER SCAN BILLET VALIDE (VERT • 112 MS)
          </Text>
        </Pressable>

        <View style={styles.simRow}>
          <Pressable
            onPress={() => triggerSimulatedScan("ALREADY_USED")}
            style={[styles.simBtnHalf, { backgroundColor: "#b91c1c" }]}
          >
            <Text style={styles.simBtnText}>DÉJÀ SCANNÉ (ROUGE)</Text>
          </Pressable>

          <Pressable
            onPress={() => triggerSimulatedScan("INVALID")}
            style={[
              styles.simBtnHalf,
              { backgroundColor: "#09090b", borderWidth: 1, borderColor: "#ef4444" },
            ]}
          >
            <Text style={styles.simBtnText}>FAUX QR (INVALIDE)</Text>
          </Pressable>
        </View>
      </View>

      {/* Saisie manuelle du code billet en secours */}
      <View
        style={[
          styles.manualBox,
          { borderColor: theme.border, backgroundColor: theme.card },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.muted }]}>
          SAISIE MANUELLE DU CODE BILLET (ÉCRAN ENDOMMAGÉ)
        </Text>
        <View style={styles.manualRow}>
          <TextInput
            value={manualCode}
            onChangeText={setManualCode}
            placeholder="Ex: ZWA-KIN-2026-9901"
            placeholderTextColor={theme.muted}
            autoCapitalize="characters"
            style={[
              styles.manualInput,
              {
                color: theme.fg,
                borderColor: theme.border,
                backgroundColor: theme.bg,
              },
            ]}
          />
          <Pressable
            onPress={() => triggerSimulatedScan("VALID")}
            style={[styles.verifyManualBtn, { backgroundColor: theme.fg }]}
          >
            <Text style={[styles.verifyManualText, { color: theme.bg }]}>
              VÉRIFIER
            </Text>
          </Pressable>
        </View>
      </View>

      {onOpenHistory && (
        <Pressable
          onPress={onOpenHistory}
          style={[
            styles.historyLinkBtn,
            {
              borderColor: theme.border,
              flexDirection: "row",
              justifyContent: "center",
              gap: 6,
            },
          ]}
        >
          <Text style={[styles.historyLinkText, { color: theme.fg }]}>
            VOIR L&apos;HISTORIQUE &amp; SYNCHRONISER LES SCANS
          </Text>
          <MoveRight size={14} color={theme.fg} />
        </Pressable>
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
    gap: 16,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.8,
  },
  gateLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  cameraViewfinder: {
    height: 240,
    backgroundColor: "#09090b",
    borderWidth: 1,
    borderColor: "#27272a",
    padding: 16,
    justifyContent: "space-between",
    alignItems: "center",
  },
  cameraTopMeta: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cameraEventText: {
    color: "#e4e4e7",
    fontSize: 11,
    fontWeight: "600",
  },
  cameraSpeedBadge: {
    color: "#a1a1aa",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  reticleBox: {
    width: 145,
    height: 145,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  corner: {
    position: "absolute",
    width: 24,
    height: 24,
    borderColor: "#ffffff",
  },
  topLeft: { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2 },
  topRight: { top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2 },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  laserLine: {
    width: "85%",
    height: 1.5,
    backgroundColor: "#ffffff",
  },
  cameraHint: {
    color: "#a1a1aa",
    fontSize: 11,
    letterSpacing: 0.5,
  },
  resultBanner: {
    padding: 18,
    gap: 4,
  },
  resultTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  resultHeadline: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  latencyText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "700",
  },
  resultCode: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 2,
  },
  resultOwner: {
    color: "rgba(255, 255, 255, 0.88)",
    fontSize: 12,
  },
  simSection: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.8,
  },
  simBtn: {
    paddingVertical: 14,
    alignItems: "center",
  },
  simRow: {
    flexDirection: "row",
    gap: 10,
  },
  simBtnHalf: {
    flex: 1,
    paddingVertical: 13,
    alignItems: "center",
  },
  simBtnText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  manualBox: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  manualRow: {
    flexDirection: "row",
    gap: 8,
  },
  manualInput: {
    flex: 1,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  verifyManualBtn: {
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  verifyManualText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  historyLinkBtn: {
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: "center",
  },
  historyLinkText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.6,
  },
});
