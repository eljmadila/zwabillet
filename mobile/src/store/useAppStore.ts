import React, { createContext, useContext, useState } from "react";
import { Platform } from "react-native";
import { AuthTokenResponse, MobileUser } from "@/services/auth";

export type UserMode = "BUYER" | "SCANNER";
export type Currency = "USD" | "CDF";
export type ThemeMode = "dark" | "light";

export interface AppState {
  user: MobileUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  mode: UserMode;
  currency: Currency;
  isOffline: boolean;
  themeMode: ThemeMode;
  setSession: (auth: AuthTokenResponse) => void;
  logout: () => void;
  setMode: (mode: UserMode) => void;
  setCurrency: (currency: Currency) => void;
  setOffline: (isOffline: boolean) => void;
  setThemeMode: (themeMode: ThemeMode) => void;
  toggleTheme: () => void;
}

const STORAGE_KEY = "zwabillet_mobile_session";

function loadPersistedSession(): {
  user: MobileUser | null;
  accessToken: string | null;
  refreshToken: string | null;
} {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // Ignore storage error
    }
  }
  return { user: null, accessToken: null, refreshToken: null };
}

function savePersistedSession(session: {
  user: MobileUser | null;
  accessToken: string | null;
  refreshToken: string | null;
}) {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      if (session.accessToken && session.user) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage error
    }
  }
}

const AppStoreContext = createContext<AppState | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const initial = loadPersistedSession();
  const [user, setUser] = useState<MobileUser | null>(initial.user);
  const [accessToken, setAccessToken] = useState<string | null>(initial.accessToken);
  const [refreshToken, setRefreshToken] = useState<string | null>(initial.refreshToken);
  const [mode, setMode] = useState<UserMode>(
    initial.user?.role === "SCANNER" ? "SCANNER" : "BUYER"
  );
  const [currency, setCurrency] = useState<Currency>("CDF");
  const [isOffline, setOffline] = useState<boolean>(false);
  // Fond Noir ("dark") par défaut
  const [themeMode, setThemeMode] = useState<ThemeMode>("dark");

  function toggleTheme() {
    setThemeMode((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function setSession(auth: AuthTokenResponse) {
    setUser(auth.user);
    setAccessToken(auth.access);
    setRefreshToken(auth.refresh);
    setMode(auth.user.role === "SCANNER" ? "SCANNER" : "BUYER");
    savePersistedSession({
      user: auth.user,
      accessToken: auth.access,
      refreshToken: auth.refresh,
    });
  }

  function logout() {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    setMode("BUYER");
    savePersistedSession({ user: null, accessToken: null, refreshToken: null });
  }

  return React.createElement(
    AppStoreContext.Provider,
    {
      value: {
        user,
        accessToken,
        refreshToken,
        isAuthenticated: Boolean(user && accessToken),
        mode,
        currency,
        isOffline,
        themeMode,
        setSession,
        logout,
        setMode,
        setCurrency,
        setOffline,
        setThemeMode,
        toggleTheme,
      },
    },
    children
  );
}

export function useAppStore(): AppState {
  const context = useContext(AppStoreContext);
  if (!context) {
    throw new Error("useAppStore must be used within an AppStoreProvider");
  }
  return context;
}
