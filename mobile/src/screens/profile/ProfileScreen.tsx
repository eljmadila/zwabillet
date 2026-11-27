import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { OtpLoginScreen } from "@/screens/auth/OtpLoginScreen";
import { RegisterScreen } from "@/screens/auth/RegisterScreen";
import { useAppStore } from "@/store/useAppStore";

interface ProfileScreenProps {
  onOpenScannerTab?: () => void;
  onOpenWalletTab?: () => void;
}

/**
 * Écran Profil & Paramètres Mobile :
 * - Affiche Login / Register si non connecté
 * - Affiche le profil, la devise (CDF / USD) et la bascule Mode Acheteur / Mode Scanner une fois connecté
 */
export function ProfileScreen({
  onOpenScannerTab,
  onOpenWalletTab,
}: ProfileScreenProps) {
  const {
    user,
    isAuthenticated,
    mode,
    currency,
    isOffline,
    setMode,
    setCurrency,
    setOffline,
    logout,
  } = useAppStore();
  const [authView, setAuthView] = useState<"LOGIN" | "REGISTER">("LOGIN");
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    card: isDark ? "#121215" : "#fafafa",
  };

  if (!isAuthenticated || !user) {
    return authView === "LOGIN" ? (
      <OtpLoginScreen onSwitchToRegister={() => setAuthView("REGISTER")} />
    ) : (
      <RegisterScreen onSwitchToLogin={() => setAuthView("LOGIN")} />
    );
  }

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View>
          <Text style={[styles.brand, { color: theme.fg }]}>ZWABILLET</Text>
          <Text style={[styles.roleBadge, { color: theme.muted }]}>
            RÔLE : {user.role} • MODE : {mode}
          </Text>
        </View>
        <Pressable
          onPress={logout}
          style={[styles.logoutBtn, { borderColor: theme.border }]}
        >
          <Text style={[styles.logoutText, { color: theme.fg }]}>
            DÉCONNEXION
          </Text>
        </Pressable>
      </View>

      {/* Carte Profil */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.kicker, { color: theme.muted }]}>
          COMPTE VÉRIFIÉ • JWT ACTIF
        </Text>
        <Text style={[styles.userName, { color: theme.fg }]}>
          {user.full_name}
        </Text>
        <Text style={[styles.userIdentifier, { color: theme.muted }]}>
          {user.phone_number || user.email}
        </Text>
      </View>

      {/* Devise RDC */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.muted }]}>
          DEVISE D&apos;AFFICHAGE (DOUBLE DEVISE RDC)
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

      {/* Mode Acheteur vs Mode Contrôleur Scanner */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.muted }]}>
          MODE D&apos;UTILISATION DE L&apos;APPLICATION
        </Text>
        <View style={styles.row}>
          <Pressable
            onPress={() => {
              setMode("BUYER");
              onOpenWalletTab?.();
            }}
            style={[
              styles.choiceBtn,
              {
                borderColor: mode === "BUYER" ? theme.fg : theme.border,
                backgroundColor: mode === "BUYER" ? theme.fg : "transparent",
              },
            ]}
          >
            <Text
              style={[
                styles.choiceText,
                { color: mode === "BUYER" ? theme.bg : theme.fg },
              ]}
            >
              ACHETEUR (E-WALLET)
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setMode("SCANNER");
              onOpenScannerTab?.();
            }}
            style={[
              styles.choiceBtn,
              {
                borderColor: mode === "SCANNER" ? theme.fg : theme.border,
                backgroundColor: mode === "SCANNER" ? theme.fg : "transparent",
              },
            ]}
          >
            <Text
              style={[
                styles.choiceText,
                { color: mode === "SCANNER" ? theme.bg : theme.fg },
              ]}
            >
              CONTRÔLEUR (SCANNER)
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Simulation Réseau Hors-Ligne */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.muted }]}>
          ÉTAT DU RÉSEAU (TEST RÉSILIENCE HORS-LIGNE)
        </Text>
        <Pressable
          onPress={() => setOffline(!isOffline)}
          style={[
            styles.netBtn,
            {
              borderColor: theme.fg,
              backgroundColor: isOffline ? theme.fg : "transparent",
            },
          ]}
        >
          <Text
            style={[
              styles.choiceText,
              { color: isOffline ? theme.bg : theme.fg },
            ]}
          >
            {isOffline
              ? "● MODE HORS-LIGNE ACTIVÉ (SANS INTERNET)"
              : "● CONNECTÉ AU RÉSEAU (3G / 4G / WI-FI)"}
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
    gap: 22,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingBottom: 16,
  },
  brand: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 5,
  },
  roleBadge: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  logoutBtn: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  logoutText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  card: {
    borderWidth: 1,
    padding: 20,
    gap: 6,
  },
  kicker: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 2,
  },
  userName: {
    fontSize: 22,
    fontWeight: "300",
  },
  userIdentifier: {
    fontSize: 13,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.8,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  choiceBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: "center",
  },
  netBtn: {
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: "center",
  },
  choiceText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
});
