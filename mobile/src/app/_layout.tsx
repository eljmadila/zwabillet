import { DarkTheme, DefaultTheme, Slot, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React from "react";
import { ZwaBilletSplash } from "@/components/ZwaBilletSplash";
import { AppStoreProvider, useAppStore } from "@/store/useAppStore";

SplashScreen.preventAutoHideAsync().catch(() => {});

function ThemedRootSlot() {
  const { themeMode } = useAppStore();
  return (
    <ThemeProvider value={themeMode === "dark" ? DarkTheme : DefaultTheme}>
      <ZwaBilletSplash />
      <Slot />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppStoreProvider>
      <ThemedRootSlot />
    </AppStoreProvider>
  );
}
