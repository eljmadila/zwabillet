import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, StyleSheet } from "react-native";

interface ZwaBilletSplashProps {
  durationMs?: number;
}

/**
 * Minimalist Splash Screen:
 * - Official ZwaBillet logo centered in the middle of the screen
 * - Smooth pulse animation (scale + opacity) before fading out
 */
export function ZwaBilletSplash({ durationMs = 2400 }: ZwaBilletSplashProps) {
  const [visible, setVisible] = useState(true);

  const pulseScale = useRef(new Animated.Value(0.95)).current;
  const pulseOpacity = useRef(new Animated.Value(0.85)).current;
  const containerOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});

    // Continuous pulse animation on the logo
    const pulseLoop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulseScale, {
            toValue: 1.08,
            duration: 650,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseScale, {
            toValue: 0.95,
            duration: 650,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(pulseOpacity, {
            toValue: 1,
            duration: 650,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.75,
            duration: 650,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    pulseLoop.start();

    const timer = setTimeout(() => {
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        pulseLoop.stop();
        setVisible(false);
      });
    }, durationMs);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
    };
  }, [containerOpacity, durationMs, pulseOpacity, pulseScale]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[styles.overlay, { opacity: containerOpacity }]}
      pointerEvents="auto"
    >
      <Animated.View
        style={{
          opacity: pulseOpacity,
          transform: [{ scale: pulseScale }],
        }}
      >
        <Image
          source={require("@/assets/images/zwabillet-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FAFAFA",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },
  logo: {
    width: 220,
    height: 220,
  },
});
