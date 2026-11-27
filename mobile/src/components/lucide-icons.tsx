import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useAppStore } from "@/store/useAppStore";

export interface LucideIconProps {
  size?: number;
  color?: string;
}

/**
 * Icônes Lucide (MoveLeft, MoveRight, RefreshCw, Sun, Moon) + Bouton Switch Thème Mobile
 */
export function MoveLeft({ size = 14, color = "#09090b" }: LucideIconProps) {
  const headSize = Math.max(5, Math.round(size * 0.42));
  return (
    <View style={[styles.container, { width: size + 2, height: size }]}>
      <View
        style={[
          styles.arrowHeadLeft,
          {
            width: headSize,
            height: headSize,
            borderColor: color,
          },
        ]}
      />
      <View
        style={[
          styles.shaft,
          {
            width: size,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

export function MoveRight({ size = 14, color = "#09090b" }: LucideIconProps) {
  const headSize = Math.max(5, Math.round(size * 0.42));
  return (
    <View style={[styles.container, { width: size + 2, height: size }]}>
      <View
        style={[
          styles.shaft,
          {
            width: size,
            backgroundColor: color,
          },
        ]}
      />
      <View
        style={[
          styles.arrowHeadRight,
          {
            width: headSize,
            height: headSize,
            borderColor: color,
          },
        ]}
      />
    </View>
  );
}

export function RefreshCw({ size = 12, color = "#09090b" }: LucideIconProps) {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.6,
          borderColor: color,
          borderRightColor: "transparent",
        }}
      />
    </View>
  );
}

export function Sun({ size = 16, color = "#ffffff" }: LucideIconProps) {
  const core = Math.round(size * 0.48);
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Rayons verticaux / horizontaux / diagonaux */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: 1.5,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 1.5,
          height: size,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: "absolute",
          width: size * 0.85,
          height: 1.5,
          backgroundColor: color,
          transform: [{ rotate: "45deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: size * 0.85,
          height: 1.5,
          backgroundColor: color,
          transform: [{ rotate: "-45deg" }],
        }}
      />
      {/* Disque solaire central */}
      <View
        style={{
          width: core,
          height: core,
          borderRadius: core / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function Moon({
  size = 16,
  color = "#09090b",
  bgColor = "#ffffff",
}: LucideIconProps & { bgColor?: string }) {
  const outer = Math.round(size * 0.82);
  const cutout = Math.round(size * 0.68);
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={{
          width: outer,
          height: outer,
          borderRadius: outer / 2,
          backgroundColor: color,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: -2,
            right: -2,
            width: cutout,
            height: cutout,
            borderRadius: cutout / 2,
            backgroundColor: bgColor,
          }}
        />
      </View>
    </View>
  );
}

/**
 * Bouton Switch Soleil / Lune réutilisable sur tous les écrans Mobile
 */
export function ThemeToggleButton() {
  const { themeMode, toggleTheme } = useAppStore();
  const isDark = themeMode === "dark";
  const fg = isDark ? "#ffffff" : "#09090b";
  const bg = isDark ? "#09090b" : "#ffffff";
  const border = isDark ? "#27272a" : "#e4e4e7";

  return (
    <Pressable
      onPress={toggleTheme}
      accessibilityLabel={isDark ? "Passer en mode clair" : "Passer en mode noir"}
      style={[
        styles.toggleBtn,
        {
          borderColor: border,
          backgroundColor: bg,
        },
      ]}
    >
      {isDark ? (
        <Sun size={15} color={fg} />
      ) : (
        <Moon size={15} color={fg} bgColor={bg} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  shaft: {
    height: 1.6,
  },
  arrowHeadLeft: {
    position: "absolute",
    left: 1,
    borderLeftWidth: 1.6,
    borderBottomWidth: 1.6,
    transform: [{ rotate: "45deg" }],
  },
  arrowHeadRight: {
    position: "absolute",
    right: 1,
    borderRightWidth: 1.6,
    borderTopWidth: 1.6,
    transform: [{ rotate: "45deg" }],
  },
  toggleBtn: {
    width: 34,
    height: 34,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
