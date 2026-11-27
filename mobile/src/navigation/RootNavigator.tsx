import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BuyerHomeScreen } from "@/screens/buyer/BuyerHomeScreen";
import { EventDetailScreen } from "@/screens/buyer/EventDetailScreen";
import { MobileCheckoutScreen } from "@/screens/buyer/MobileCheckoutScreen";
import { TicketQrDetailScreen } from "@/screens/buyer/TicketQrDetailScreen";
import { WalletScreen } from "@/screens/buyer/WalletScreen";
import { ProfileScreen } from "@/screens/profile/ProfileScreen";
import { ScannerHistoryScreen } from "@/screens/scanner/ScannerHistoryScreen";
import { ScannerManifestScreen } from "@/screens/scanner/ScannerManifestScreen";
import { ScannerScreen } from "@/screens/scanner/ScannerScreen";
import {
  INITIAL_MOBILE_TICKETS,
  INITIAL_SCAN_RECORDS,
  MOBILE_EVENTS,
  MobileEvent,
  MobileScanRecord,
  MobileTicketTier,
  MobileWalletTicket,
} from "@/services/mockData";

export type MobileTab = "DISCOVER" | "WALLET" | "SCANNER" | "PROFILE";

function TabIcon({ tab, color }: { tab: MobileTab; color: string }) {
  if (tab === "DISCOVER") {
    // 2x2 Geometric Catalog Grid Icon
    return (
      <View style={iconStyles.box}>
        <View style={iconStyles.gridRow}>
          <View style={[iconStyles.gridCell, { borderColor: color }]} />
          <View style={[iconStyles.gridCell, { borderColor: color }]} />
        </View>
        <View style={iconStyles.gridRow}>
          <View style={[iconStyles.gridCell, { borderColor: color }]} />
          <View style={[iconStyles.gridCell, { borderColor: color }]} />
        </View>
      </View>
    );
  }

  if (tab === "WALLET") {
    // Minimalist Ticket / E-Wallet Icon
    return (
      <View style={iconStyles.box}>
        <View style={[iconStyles.ticketFrame, { borderColor: color }]}>
          <View style={[iconStyles.ticketStubLine, { backgroundColor: color }]} />
          <View style={[iconStyles.ticketBar, { backgroundColor: color }]} />
        </View>
      </View>
    );
  }

  if (tab === "SCANNER") {
    // QR Viewfinder Reticle Icon
    return (
      <View style={iconStyles.box}>
        <View style={iconStyles.scannerFrame}>
          <View style={[iconStyles.cornerTL, { borderColor: color }]} />
          <View style={[iconStyles.cornerTR, { borderColor: color }]} />
          <View style={[iconStyles.cornerBL, { borderColor: color }]} />
          <View style={[iconStyles.cornerBR, { borderColor: color }]} />
          <View style={[iconStyles.scanLaser, { backgroundColor: color }]} />
        </View>
      </View>
    );
  }

  // Minimalist User Profile Icon
  return (
    <View style={iconStyles.box}>
      <View style={[iconStyles.userHead, { borderColor: color }]} />
      <View style={[iconStyles.userShoulders, { borderColor: color }]} />
    </View>
  );
}

interface RootNavigatorProps {
  initialTab?: MobileTab;
}

/**
 * Navigation principale Mobile ZwaBillet (iOS / Android / Web) :
 * - Onglet 1 : CATALOGUE (BuyerHomeScreen -> EventDetailScreen -> MobileCheckoutScreen)
 * - Onglet 2 : E-WALLET (WalletScreen -> TicketQrDetailScreen + Transfert)
 * - Onglet 3 : SCANNER QR (ScannerManifestScreen -> ScannerScreen -> ScannerHistoryScreen)
 * - Onglet 4 : COMPTE (ProfileScreen / OtpLoginScreen / RegisterScreen)
 */
export function RootNavigator({ initialTab = "DISCOVER" }: RootNavigatorProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [activeTab, setActiveTab] = useState<MobileTab>(initialTab);

  // État Stack Catalogue & Achat
  const [selectedEvent, setSelectedEvent] = useState<MobileEvent | null>(null);
  const [checkoutDraft, setCheckoutDraft] = useState<{
    event: MobileEvent;
    tier: MobileTicketTier;
    quantity: number;
  } | null>(null);

  // État Stack E-Wallet
  const [walletTickets, setWalletTickets] = useState<MobileWalletTicket[]>(
    INITIAL_MOBILE_TICKETS
  );
  const [selectedTicket, setSelectedTicket] =
    useState<MobileWalletTicket | null>(null);

  // État Stack Contrôleur Scanner
  const [scannerView, setScannerView] = useState<
    "MANIFEST" | "CAMERA" | "HISTORY"
  >("MANIFEST");
  const [scannerEvent, setScannerEvent] = useState<MobileEvent>(
    MOBILE_EVENTS[0]
  );
  const [scannerGate, setScannerGate] = useState<string>(
    "Porte VIP Pelouse Or"
  );
  const [scanRecords, setScanRecords] =
    useState<MobileScanRecord[]>(INITIAL_SCAN_RECORDS);

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
  };

  function handleTransferTicket(ticketId: string, _recipient: string) {
    const newSig =
      Math.random().toString(16).slice(2) +
      Math.random().toString(16).slice(2) +
      Math.random().toString(16).slice(2);
    setWalletTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, status: "TRANSFERRED", qr_signature: newSig }
          : t
      )
    );
    setSelectedTicket((curr) =>
      curr && curr.id === ticketId
        ? { ...curr, status: "TRANSFERRED", qr_signature: newSig }
        : curr
    );
  }

  function handleSyncScans() {
    setScanRecords((prev) => prev.map((r) => ({ ...r, synced: true })));
  }

  function renderContent() {
    if (activeTab === "DISCOVER") {
      if (checkoutDraft) {
        return (
          <MobileCheckoutScreen
            event={checkoutDraft.event}
            tier={checkoutDraft.tier}
            quantity={checkoutDraft.quantity}
            onBack={() => setCheckoutDraft(null)}
            onPaymentSuccess={(newTicket) => {
              setWalletTickets((prev) => [newTicket, ...prev]);
              setCheckoutDraft(null);
              setSelectedEvent(null);
              setSelectedTicket(newTicket);
              setActiveTab("WALLET");
            }}
          />
        );
      }

      if (selectedEvent) {
        return (
          <EventDetailScreen
            event={selectedEvent}
            onBack={() => setSelectedEvent(null)}
            onProceedToCheckout={(draft) => setCheckoutDraft(draft)}
          />
        );
      }

      return (
        <BuyerHomeScreen
          onSelectEvent={(evt) => setSelectedEvent(evt)}
          onOpenWallet={() => setActiveTab("WALLET")}
        />
      );
    }

    if (activeTab === "WALLET") {
      if (selectedTicket) {
        return (
          <TicketQrDetailScreen
            ticket={selectedTicket}
            onBack={() => setSelectedTicket(null)}
            onTransferTicket={handleTransferTicket}
          />
        );
      }
      return (
        <WalletScreen
          tickets={walletTickets}
          onSelectTicket={(t) => setSelectedTicket(t)}
        />
      );
    }

    if (activeTab === "SCANNER") {
      const pendingCount = scanRecords.filter((r) => !r.synced).length;

      if (scannerView === "CAMERA") {
        return (
          <ScannerScreen
            event={scannerEvent}
            gate={scannerGate}
            onBack={() => setScannerView("MANIFEST")}
            onRecordScan={(rec) => setScanRecords((prev) => [rec, ...prev])}
            onOpenHistory={() => setScannerView("HISTORY")}
          />
        );
      }

      if (scannerView === "HISTORY") {
        return (
          <ScannerHistoryScreen
            records={scanRecords}
            onBack={() => setScannerView("CAMERA")}
            onSyncAll={handleSyncScans}
          />
        );
      }

      return (
        <ScannerManifestScreen
          selectedEvent={scannerEvent}
          onSelectEvent={setScannerEvent}
          selectedGate={scannerGate}
          onSelectGate={setScannerGate}
          pendingCount={pendingCount}
          onOpenCamera={() => setScannerView("CAMERA")}
          onOpenHistory={() => setScannerView("HISTORY")}
          onSyncScans={handleSyncScans}
        />
      );
    }

    return (
      <ProfileScreen
        onOpenScannerTab={() => setActiveTab("SCANNER")}
        onOpenWalletTab={() => setActiveTab("WALLET")}
      />
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <View style={styles.contentArea}>{renderContent()}</View>

      {/* Barre de Navigation Inférieure avec Icônes & Libellé en bas */}
      <View
        style={[
          styles.bottomBar,
          { backgroundColor: theme.bg, borderTopColor: theme.border },
        ]}
      >
        {(
          [
            { id: "DISCOVER", label: "Catalogue" },
            { id: "WALLET", label: "Billets", badge: walletTickets.length },
            { id: "SCANNER", label: "Scanner" },
            { id: "PROFILE", label: "Compte" },
          ] as { id: MobileTab; label: string; badge?: number }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          const iconColor = active ? theme.fg : theme.muted;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={styles.navTab}
            >
              <View
                style={[
                  styles.activeIndicator,
                  { backgroundColor: active ? theme.fg : "transparent" },
                ]}
              />
              <View style={styles.iconContainer}>
                <TabIcon tab={tab.id} color={iconColor} />
                {typeof tab.badge === "number" && tab.badge > 0 && (
                  <View
                    style={[
                      styles.badgePill,
                      { backgroundColor: theme.fg },
                    ]}
                  >
                    <Text style={[styles.badgeText, { color: theme.bg }]}>
                      {tab.badge}
                    </Text>
                  </View>
                )}
              </View>
              <Text
                style={[
                  styles.navTabText,
                  {
                    color: iconColor,
                    fontWeight: active ? "700" : "500",
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const iconStyles = StyleSheet.create({
  box: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  gridRow: {
    flexDirection: "row",
    gap: 2.5,
  },
  gridCell: {
    width: 8,
    height: 8,
    borderWidth: 1.6,
  },
  ticketFrame: {
    width: 21,
    height: 15,
    borderWidth: 1.6,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 3,
    gap: 3,
  },
  ticketStubLine: {
    width: 1.5,
    height: 9,
  },
  ticketBar: {
    flex: 1,
    height: 1.5,
  },
  scannerFrame: {
    width: 19,
    height: 19,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  cornerTL: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 5,
    height: 5,
    borderTopWidth: 1.8,
    borderLeftWidth: 1.8,
  },
  cornerTR: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 5,
    height: 5,
    borderTopWidth: 1.8,
    borderRightWidth: 1.8,
  },
  cornerBL: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: 5,
    height: 5,
    borderBottomWidth: 1.8,
    borderLeftWidth: 1.8,
  },
  cornerBR: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 5,
    height: 5,
    borderBottomWidth: 1.8,
    borderRightWidth: 1.8,
  },
  scanLaser: {
    width: 12,
    height: 1.6,
  },
  userHead: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.6,
  },
  userShoulders: {
    width: 15,
    height: 7,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    borderTopWidth: 1.6,
    borderLeftWidth: 1.6,
    borderRightWidth: 1.6,
  },
});

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  contentArea: {
    flex: 1,
  },
  bottomBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingHorizontal: 6,
    paddingBottom: 8,
  },
  navTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 6,
    gap: 4,
    position: "relative",
  },
  activeIndicator: {
    position: "absolute",
    top: 0,
    width: 28,
    height: 2,
  },
  iconContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  badgePill: {
    position: "absolute",
    top: -4,
    right: -12,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 8,
    fontWeight: "700",
  },
  navTabText: {
    fontSize: 10,
    letterSpacing: 0.6,
  },
});
