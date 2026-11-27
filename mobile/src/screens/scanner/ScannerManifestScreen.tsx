import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { MOBILE_EVENTS, MobileEvent } from "@/services/mockData";
import { useAppStore } from "@/store/useAppStore";
import { MoveRight, RefreshCw } from "@/components/lucide-icons";

interface ScannerManifestScreenProps {
  selectedEvent: MobileEvent;
  onSelectEvent: (evt: MobileEvent) => void;
  selectedGate: string;
  onSelectGate: (gate: string) => void;
  pendingCount: number;
  onOpenCamera: () => void;
  onOpenHistory: () => void;
  onSyncScans: () => void;
}

const GATES = [
  "Porte VIP Pelouse Or",
  "Porte Gradin Nord A",
  "Porte Gradin Sud B",
  "Salon Présidentiel VVIP",
];

/**
 * Écran Contrôleur 1 : Sélection Porte / Événement & Téléchargement Préalable du Manifeste Crypté (Offline-First)
 */
export function ScannerManifestScreen({
  selectedEvent,
  onSelectEvent,
  selectedGate,
  onSelectGate,
  pendingCount,
  onOpenCamera,
  onOpenHistory,
  onSyncScans,
}: ScannerManifestScreenProps) {
  const { isOffline, setOffline } = useAppStore();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [manifestDownloaded, setManifestDownloaded] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState("17:45");

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    card: isDark ? "#121215" : "#fafafa",
  };

  const totalSold = selectedEvent.ticket_tiers.reduce(
    (sum, t) => sum + t.sold_quantity,
    0
  );

  function handlePreloadManifest() {
    setManifestDownloaded(true);
    const now = new Date();
    setLastSyncTime(
      `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`
    );
  }

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.scrollContent}
    >
      {/* En-tête Contrôle d'Accès & Bascule Réseau */}
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.kicker, { color: theme.muted }]}>
            CONTRÔLE D&apos;ACCÈS • OFFLINE-FIRST
          </Text>
          <Text style={[styles.heading, { color: theme.fg }]}>
            Configuration Porte
          </Text>
        </View>

        <Pressable
          onPress={() => setOffline(!isOffline)}
          style={[
            styles.netToggle,
            {
              borderColor: theme.fg,
              backgroundColor: isOffline ? theme.fg : "transparent",
            },
          ]}
        >
          <Text
            style={[
              styles.netToggleText,
              { color: isOffline ? theme.bg : theme.fg },
            ]}
          >
            {isOffline ? "● MODE HORS-LIGNE" : "● RÉSEAU 4G ACTIF"}
          </Text>
        </Pressable>
      </View>

      {/* État du Manifeste SQLite Local */}
      <View
        style={[
          styles.manifestCard,
          { borderColor: theme.fg, backgroundColor: theme.card },
        ]}
      >
        <View style={styles.manifestHeader}>
          <Text style={[styles.manifestKicker, { color: theme.muted }]}>
            BASE LOCALE CHIFFRÉE (SQLITE / MMKV)
          </Text>
          <Text style={[styles.manifestSync, { color: theme.fg }]}>
            MAJ : {lastSyncTime}
          </Text>
        </View>

        <Text style={[styles.manifestCount, { color: theme.fg }]}>
          {manifestDownloaded ? totalSold.toLocaleString("fr-FR") : "0"} Billets
          Signés en Cache
        </Text>
        <Text style={[styles.manifestSub, { color: theme.muted }]}>
          Validation locale instantanée (&lt; 300 ms) résistante aux coupures
          Internet aux portes du stade.
        </Text>

        <View style={styles.manifestActions}>
          <Pressable
            onPress={handlePreloadManifest}
            style={[
              styles.preloadBtn,
              {
                borderColor: theme.fg,
                flexDirection: "row",
                justifyContent: "center",
                gap: 6,
              },
            ]}
          >
            <RefreshCw size={12} color={theme.fg} />
            <Text style={[styles.preloadBtnText, { color: theme.fg }]}>
              ACTUALISER LA LISTE CRYPTÉE
            </Text>
          </Pressable>

          {pendingCount > 0 && (
            <Pressable
              onPress={onSyncScans}
              style={[styles.syncBtn, { backgroundColor: theme.fg }]}
            >
              <Text style={[styles.syncBtnText, { color: theme.bg }]}>
                SYNCHRONISER ({pendingCount})
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Sélection de l'Événement à contrôler */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.muted }]}>
          1. ÉVÉNEMENT ASSIGNÉ
        </Text>
        {MOBILE_EVENTS.slice(0, 3).map((evt) => {
          const active = evt.id === selectedEvent.id;
          return (
            <Pressable
              key={evt.id}
              onPress={() => onSelectEvent(evt)}
              style={[
                styles.optionCard,
                {
                  borderColor: active ? theme.fg : theme.border,
                  backgroundColor: active ? theme.fg : theme.card,
                },
              ]}
            >
              <Text
                style={[
                  styles.optionTitle,
                  { color: active ? theme.bg : theme.fg },
                ]}
              >
                {evt.title}
              </Text>
              <Text
                style={[
                  styles.optionMeta,
                  { color: active ? theme.bg : theme.muted },
                ]}
              >
                {evt.city} • {evt.venue_name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Sélection de la Porte */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.muted }]}>
          2. PORTE D&apos;ENTRÉE AFFECTÉE
        </Text>
        <View style={styles.gateGrid}>
          {GATES.map((gate) => {
            const active = gate === selectedGate;
            return (
              <Pressable
                key={gate}
                onPress={() => onSelectGate(gate)}
                style={[
                  styles.gateBtn,
                  {
                    borderColor: active ? theme.fg : theme.border,
                    backgroundColor: active ? theme.fg : "transparent",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.gateBtnText,
                    { color: active ? theme.bg : theme.fg },
                  ]}
                >
                  {gate.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Boutons d'Action : Ouvrir Caméra Scanner Haute Vitesse & Historique */}
      <View style={styles.ctaGroup}>
        <Pressable
          onPress={onOpenCamera}
          style={[
            styles.launchCameraBtn,
            {
              backgroundColor: theme.fg,
              flexDirection: "row",
              justifyContent: "center",
              gap: 6,
            },
          ]}
        >
          <Text style={[styles.launchCameraText, { color: theme.bg }]}>
            OUVRIR LE SCANNER CAMÉRA HAUTE VITESSE
          </Text>
          <MoveRight size={14} color={theme.bg} />
        </Pressable>

        <Pressable
          onPress={onOpenHistory}
          style={[styles.historyBtn, { borderColor: theme.border }]}
        >
          <Text style={[styles.historyBtnText, { color: theme.fg }]}>
            JOURNAL DES SCANS ({pendingCount} EN ATTENTE DE SYNC)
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
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  kicker: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
  },
  heading: {
    fontSize: 24,
    fontWeight: "300",
    marginTop: 2,
  },
  netToggle: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  netToggleText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  manifestCard: {
    borderWidth: 1.5,
    padding: 18,
    gap: 8,
  },
  manifestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  manifestKicker: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.8,
  },
  manifestSync: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  manifestCount: {
    fontSize: 22,
    fontWeight: "600",
  },
  manifestSub: {
    fontSize: 12,
    lineHeight: 18,
  },
  manifestActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  preloadBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 11,
    alignItems: "center",
  },
  preloadBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  syncBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  syncBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 2,
  },
  optionCard: {
    borderWidth: 1,
    padding: 14,
    gap: 3,
  },
  optionTitle: {
    fontSize: 13,
    fontWeight: "600",
  },
  optionMeta: {
    fontSize: 11,
  },
  gateGrid: {
    gap: 8,
  },
  gateBtn: {
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  gateBtnText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  ctaGroup: {
    gap: 10,
    marginTop: 4,
  },
  launchCameraBtn: {
    paddingVertical: 16,
    alignItems: "center",
  },
  launchCameraText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  historyBtn: {
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: "center",
  },
  historyBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.6,
  },
});
