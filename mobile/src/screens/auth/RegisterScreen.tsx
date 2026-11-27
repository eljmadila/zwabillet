import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import {
  OtpChannel,
  registerMobileWithEmail,
  requestMobileOtp,
  verifyMobileOtp,
} from "@/services/auth";
import { useAppStore } from "@/store/useAppStore";

type RegisterMode = "OTP" | "EMAIL";

interface RegisterScreenProps {
  onSwitchToLogin?: () => void;
  onAuthSuccess?: () => void;
}

/**
 * Écran Mobile d'Inscription ZwaBillet (Style minimaliste Noir & Blanc Calvin Klein) :
 * - Mode 1 : Inscription Rapide par Téléphone (+243 OTP SMS / WhatsApp)
 * - Mode 2 : Inscription par E-mail & Mot de passe
 */
export function RegisterScreen({
  onSwitchToLogin,
  onAuthSuccess,
}: RegisterScreenProps) {
  const { setSession } = useAppStore();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [mode, setMode] = useState<RegisterMode>("OTP");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("+243");

  // OTP
  const [channel, setChannel] = useState<OtpChannel>("SMS");
  const [otpStep, setOtpStep] = useState<"FORM" | "VERIFY">("FORM");
  const [otpCode, setOtpCode] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);

  // Email
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const theme = {
    bg: isDark ? "#09090b" : "#ffffff",
    fg: isDark ? "#ffffff" : "#09090b",
    muted: isDark ? "#a1a1aa" : "#71717a",
    border: isDark ? "#27272a" : "#e4e4e7",
    inputBg: isDark ? "#18181b" : "#fafafa",
    cardBg: isDark ? "#121215" : "#f4f4f5",
  };

  async function handleStartOtpRegistration() {
    if (!fullName.trim()) {
      setError("Veuillez saisir votre nom complet.");
      return;
    }
    setError(null);
    setInfoMessage(null);
    setLoading(true);
    try {
      const res = await requestMobileOtp(phoneNumber, channel);
      setPhoneNumber(res.phone_number);
      setOtpStep("VERIFY");
      setInfoMessage(res.detail);
      setDebugOtp(res.debug_otp || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d'envoyer le code OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmOtpRegistration() {
    if (otpCode.trim().length !== 6) return;
    setError(null);
    setLoading(true);
    try {
      const auth = await verifyMobileOtp({
        phone_number: phoneNumber,
        code: otpCode.trim(),
        full_name: fullName.trim(),
      });
      setSession(auth);
      onAuthSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Code OTP invalide.");
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailRegistration() {
    if (!fullName.trim() || !email.trim() || password.length < 8) {
      setError("Veuillez remplir tous les champs (mot de passe de 8 caractères min.).");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const cleanedPhone =
        phoneNumber.trim() && phoneNumber.trim() !== "+243"
          ? phoneNumber.trim()
          : undefined;
      const auth = await registerMobileWithEmail({
        email: email.trim(),
        full_name: fullName.trim(),
        password,
        phone_number: cleanedPhone,
      });
      setSession(auth);
      onAuthSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <View style={styles.brandHeader}>
            <View style={[styles.monogramBox, { borderColor: theme.fg }]}>
              <Text style={[styles.monogramText, { color: theme.fg }]}>zB</Text>
            </View>
            <Text style={[styles.wordmark, { color: theme.fg }]}>ZWABILLET</Text>
          </View>

          <View style={styles.titleBlock}>
            <Text style={[styles.kicker, { color: theme.muted }]}>
              NOUVEAU COMPTE MOBILE
            </Text>
            <Text style={[styles.heading, { color: theme.fg }]}>Inscription</Text>
          </View>

          {/* Sélecteur de mode */}
          <View style={[styles.tabBar, { borderColor: theme.border }]}>
            <Pressable
              onPress={() => {
                setMode("OTP");
                setError(null);
              }}
              style={[
                styles.tabButton,
                mode === "OTP" && { backgroundColor: theme.fg },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: mode === "OTP" ? theme.bg : theme.muted },
                ]}
              >
                RAPIDE PAR OTP (+243)
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMode("EMAIL");
                setError(null);
              }}
              style={[
                styles.tabButton,
                mode === "EMAIL" && { backgroundColor: theme.fg },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: mode === "EMAIL" ? theme.bg : theme.muted },
                ]}
              >
                PAR E-MAIL
              </Text>
            </Pressable>
          </View>

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {infoMessage && (
            <View
              style={[
                styles.infoBox,
                { backgroundColor: theme.cardBg, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.infoText, { color: theme.fg }]}>
                {infoMessage}
              </Text>
              {debugOtp && (
                <Pressable
                  onPress={() => setOtpCode(debugOtp)}
                  style={styles.debugOtpButton}
                >
                  <Text style={[styles.debugOtpText, { color: theme.fg }]}>
                    [Mode Dev] Code OTP : {debugOtp} (Appuyer pour remplir)
                  </Text>
                </Pressable>
              )}
            </View>
          )}

          {/* MODE 1 : INSCRIPTION OTP (+243) */}
          {mode === "OTP" && otpStep === "FORM" && (
            <View style={styles.formSection}>
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.muted }]}>
                  NOM COMPLET
                </Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Ex: Patrick Kabongo"
                  placeholderTextColor={theme.muted}
                  style={[
                    styles.input,
                    {
                      color: theme.fg,
                      borderColor: theme.border,
                      backgroundColor: theme.inputBg,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.muted }]}>
                  NUMÉRO DE TÉLÉPHONE (+243)
                </Text>
                <TextInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  placeholder="+243 81 000 0000"
                  placeholderTextColor={theme.muted}
                  keyboardType="phone-pad"
                  style={[
                    styles.input,
                    {
                      color: theme.fg,
                      borderColor: theme.border,
                      backgroundColor: theme.inputBg,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.muted }]}>
                  RECEVOIR LE CODE PAR
                </Text>
                <View style={styles.channelRow}>
                  {(["SMS", "WHATSAPP"] as OtpChannel[]).map((ch) => {
                    const active = channel === ch;
                    return (
                      <Pressable
                        key={ch}
                        onPress={() => setChannel(ch)}
                        style={[
                          styles.channelButton,
                          {
                            borderColor: active ? theme.fg : theme.border,
                            backgroundColor: active ? theme.fg : "transparent",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.channelButtonText,
                            { color: active ? theme.bg : theme.fg },
                          ]}
                        >
                          {ch}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <Pressable
                onPress={handleStartOtpRegistration}
                disabled={loading}
                style={[
                  styles.submitButton,
                  { backgroundColor: theme.fg, opacity: loading ? 0.6 : 1 },
                ]}
              >
                {loading ? (
                  <ActivityIndicator color={theme.bg} size="small" />
                ) : (
                  <Text style={[styles.submitButtonText, { color: theme.bg }]}>
                    CONTINUER &amp; RECEVOIR L&apos;OTP
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          {mode === "OTP" && otpStep === "VERIFY" && (
            <View style={styles.formSection}>
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={[styles.label, { color: theme.muted }]}>
                    CODE OTP À 6 CHIFFRES
                  </Text>
                  <Pressable
                    onPress={() => {
                      setOtpStep("FORM");
                      setOtpCode("");
                      setInfoMessage(null);
                      setDebugOtp(null);
                    }}
                  >
                    <Text style={[styles.linkText, { color: theme.fg }]}>
                      Modifier
                    </Text>
                  </Pressable>
                </View>
                <TextInput
                  value={otpCode}
                  onChangeText={(txt) => setOtpCode(txt.replace(/\D/g, ""))}
                  placeholder="000000"
                  placeholderTextColor={theme.muted}
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[
                    styles.otpInput,
                    {
                      color: theme.fg,
                      borderColor: theme.border,
                      backgroundColor: theme.inputBg,
                    },
                  ]}
                />
              </View>

              <Pressable
                onPress={handleConfirmOtpRegistration}
                disabled={loading || otpCode.length !== 6}
                style={[
                  styles.submitButton,
                  {
                    backgroundColor: theme.fg,
                    opacity: loading || otpCode.length !== 6 ? 0.5 : 1,
                  },
                ]}
              >
                {loading ? (
                  <ActivityIndicator color={theme.bg} size="small" />
                ) : (
                  <Text style={[styles.submitButtonText, { color: theme.bg }]}>
                    VALIDER &amp; CRÉER MON COMPTE
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          {/* MODE 2 : INSCRIPTION PAR EMAIL */}
          {mode === "EMAIL" && (
            <View style={styles.formSection}>
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.muted }]}>
                  NOM COMPLET
                </Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Ex: Elyamine Madila"
                  placeholderTextColor={theme.muted}
                  style={[
                    styles.input,
                    {
                      color: theme.fg,
                      borderColor: theme.border,
                      backgroundColor: theme.inputBg,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.muted }]}>
                  ADRESSE E-MAIL
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="nom@domaine.com"
                  placeholderTextColor={theme.muted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={[
                    styles.input,
                    {
                      color: theme.fg,
                      borderColor: theme.border,
                      backgroundColor: theme.inputBg,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.muted }]}>
                  TÉLÉPHONE MOBILE MONEY (OPTIONNEL)
                </Text>
                <TextInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  placeholder="+243 97 000 0000"
                  placeholderTextColor={theme.muted}
                  keyboardType="phone-pad"
                  style={[
                    styles.input,
                    {
                      color: theme.fg,
                      borderColor: theme.border,
                      backgroundColor: theme.inputBg,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.muted }]}>
                  MOT DE PASSE (8 CARACTÈRES MIN.)
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={theme.muted}
                  secureTextEntry
                  autoCapitalize="none"
                  style={[
                    styles.input,
                    {
                      color: theme.fg,
                      borderColor: theme.border,
                      backgroundColor: theme.inputBg,
                    },
                  ]}
                />
              </View>

              <Pressable
                onPress={handleEmailRegistration}
                disabled={loading}
                style={[
                  styles.submitButton,
                  { backgroundColor: theme.fg, opacity: loading ? 0.6 : 1 },
                ]}
              >
                {loading ? (
                  <ActivityIndicator color={theme.bg} size="small" />
                ) : (
                  <Text style={[styles.submitButtonText, { color: theme.bg }]}>
                    CRÉER MON COMPTE
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          {onSwitchToLogin && (
            <View style={[styles.footerRow, { borderTopColor: theme.border }]}>
              <Text style={[styles.footerText, { color: theme.muted }]}>
                Déjà membre ?{" "}
              </Text>
              <Pressable onPress={onSwitchToLogin}>
                <Text style={[styles.footerLink, { color: theme.fg }]}>
                  SE CONNECTER
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 36,
  },
  container: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    gap: 24,
  },
  brandHeader: {
    alignItems: "center",
    gap: 8,
  },
  monogramBox: {
    width: 48,
    height: 48,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  monogramText: {
    fontSize: 22,
    fontWeight: "700",
  },
  wordmark: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 6,
  },
  titleBlock: { gap: 4 },
  kicker: { fontSize: 10, fontWeight: "600", letterSpacing: 2.5 },
  heading: { fontSize: 28, fontWeight: "300" },
  tabBar: { flexDirection: "row", borderWidth: 1, padding: 4 },
  tabButton: { flex: 1, paddingVertical: 10, alignItems: "center" },
  tabText: { fontSize: 11, fontWeight: "600", letterSpacing: 1.2 },
  errorBox: {
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.45)",
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  errorText: { color: "#ef4444", fontSize: 12 },
  infoBox: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  infoText: { fontSize: 12 },
  debugOtpButton: { paddingVertical: 4 },
  debugOtpText: {
    fontSize: 12,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  formSection: { gap: 18 },
  fieldGroup: { gap: 8 },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: { fontSize: 11, fontWeight: "600", letterSpacing: 1.8 },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },
  otpInput: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 22,
    fontWeight: "600",
    letterSpacing: 10,
    textAlign: "center",
  },
  channelRow: { flexDirection: "row", gap: 12 },
  channelButton: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 11,
    alignItems: "center",
  },
  channelButtonText: { fontSize: 11, fontWeight: "600", letterSpacing: 1.5 },
  submitButton: {
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  submitButtonText: { fontSize: 12, fontWeight: "700", letterSpacing: 2.5 },
  linkText: { fontSize: 11, textDecorationLine: "underline" },
  footerRow: {
    borderTopWidth: 1,
    paddingTop: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: { fontSize: 12 },
  footerLink: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textDecorationLine: "underline",
  },
});
