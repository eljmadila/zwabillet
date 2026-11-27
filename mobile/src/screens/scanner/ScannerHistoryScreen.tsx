import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { MobileScanRecord } from "@/services/mockData";
import { MoveLeft } from "@/components/lucide-icons";

interface ScannerHistoryScreenProps {
  records: MobileScanRecord[];
  onBack: () => void;
  onSyncAll: () => void;
}

/**
 * Écran Contrôleur 3 : Journal Local des Passages aux Portes (ScanLogs) & Réconciliation Serveur
 */
export function ScannerHistoryScreen({
  records,
  onBack,
  onSyncAll,
}: ScannerHistoryScreenProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    card: isDark ? "#121215" : "#fafafa",
  };

  const pendingCount = records.filter((r) => !r.synced).length;
  const validCount = records.filter((r) => r.result === "VALID").length;
  const rejectedCount = records.length - validCount;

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
          RETOUR AU SCANNER
        </Text>
      </Pressable>

      <View style={styles.headerBlock}>
        <Text style={[styles.kicker, { color: theme.muted }]}>
          AUDIT DES PASSAGES AUX PORTES
        </Text>
        <Text style={[styles.heading, { color: theme.fg }]}>
          Journal Local &amp; Synchronisation
        </Text>
      </View>

      {/* Compteurs */}
      <View style={styles.statsRow}>
        <View
          style={[
            styles.statBox,
            { borderColor: theme.border, backgroundColor: theme.card },
          ]}
        >
          <Text style={[styles.statLabel, { color: theme.muted }]}>
            ENTRÉES VALIDES
          </Text>
          <Text style={[styles.statVal, { color: theme.fg }]}>{validCount}</Text>
        </View>
        <View
          style={[
            styles.statBox,
            { borderColor: theme.border, backgroundColor: theme.card },
          ]}
        >
          <Text style={[styles.statLabel, { color: theme.muted }]}>
            REJETS / FRAUDES
          </Text>
          <Text style={[styles.statVal, { color: theme.fg }]}>
            {rejectedCount}
          </Text>
        </View>
        <View
          style={[
            styles.statBox,
            { borderColor: theme.border, backgroundColor: theme.card },
          ]}
        >
          <Text style={[styles.statLabel, { color: theme.muted }]}>
            NON SYNCHRONISÉS
          </Text>
          <Text style={[styles.statVal, { color: theme.fg }]}>
            {pendingCount}
          </Text>
        </View>
      </View>

      {/* Bouton de synchronisation par lot (/api/checkin/sync/) */}
      <Pressable
        onPress={onSyncAll}
        style={[
          styles.syncBtn,
          {
            backgroundColor: theme.fg,
            opacity: pendingCount === 0 ? 0.5 : 1,
          },
        ]}
      >
        <Text style={[styles.syncBtnText, { color: theme.bg }]}>
          {pendingCount > 0
            ? `SYNCHRONISER ${pendingCount} SCAN(S) HORS-LIGNE AVEC LE SERVEUR`
            : "TOUS LES SCANS SONT SYNCHRONISÉS ✓"}
        </Text>
      </Pressable>

      {/* Liste des passages */}
      <View style={styles.list}>
        {records.map((rec) => (
          <View
            key={rec.id}
            style={[
              styles.logCard,
              { borderColor: theme.border, backgroundColor: theme.card },
            ]}
          >
            <View style={styles.logTop}>
              <Text style={[styles.codeText, { color: theme.fg }]}>
                {rec.ticket_code}
              </Text>
              <View
                style={[
                  styles.resultBadge,
                  {
                    backgroundColor:
                      rec.result === "VALID" ? "#15803d" : "#b91c1c",
                  },
                ]}
              >
                <Text style={styles.resultBadgeText}>{rec.result}</Text>
              </View>
            </View>

            <Text style={[styles.attendeeText, { color: theme.fg }]}>
              {rec.attendee_name} • {rec.tier_name}
            </Text>

            <View style={styles.logMeta}>
              <Text style={[styles.metaText, { color: theme.muted }]}>
                {rec.gate} • {rec.scanned_at} ({rec.latency_ms} ms)
              </Text>
              <Text
                style={[
                  styles.syncTag,
                  { color: rec.synced ? theme.fg : theme.muted },
                ]}
              >
                {rec.synced ? "SYNCHRONISÉ ✓" : "EN FILE LOCALE"}
              </Text>
            </View>
          </View>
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
    gap: 16,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  backText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  headerBlock: {
    gap: 4,
  },
  kicker: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
  },
  heading: {
    fontSize: 24,
    fontWeight: "300",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statBox: {
    flex: 1,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  statLabel: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  statVal: {
    fontSize: 20,
    fontWeight: "600",
  },
  syncBtn: {
    paddingVertical: 15,
    alignItems: "center",
  },
  syncBtnText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.8,
  },
  list: {
    gap: 10,
  },
  logCard: {
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  logTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  codeText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1,
  },
  resultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  resultBadgeText: {
    color: "#ffffff",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  attendeeText: {
    fontSize: 13,
  },
  logMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 2,
  },
  metaText: {
    fontSize: 11,
  },
  syncTag: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
});
