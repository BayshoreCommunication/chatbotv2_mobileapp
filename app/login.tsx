import { config } from "@/constants/config";
import { useAuth } from "@/store/AuthContext";
import { useTheme } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from "react-native-svg";

// ── Icons ─────────────────────────────────────────────────────────────────────
function LogoMark({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3C7.03 3 3 6.58 3 11c0 2.4 1.1 4.57 2.87 6.1L5 21l4.27-1.53C10.39 19.8 11.18 20 12 20c4.97 0 9-3.58 9-9s-4.03-8-9-8z"
        fill={color}
      />
    </Svg>
  );
}
function EmailIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
        stroke={color}
        strokeWidth={1.8}
      />
      <Path
        d="M4 6.5l8 6.5 8-6.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
function ShieldIcon({ color }: { color: string }) {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3l7 3v5c0 4.5-2.9 8.4-7 9.5-4.1-1.1-7-5-7-9.5V6l7-3z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M9 12l2 2 4-4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
function LoginIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M10 17l5-5-5-5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M15 12H3"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ── Ambient background blobs ────────────────────────────────────────────────
const AmbientBackground = memo(function AmbientBackground({
  primary,
  secondary,
}: {
  primary: string;
  secondary: string;
}) {
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="blobA" cx="22%" cy="14%" r="55%">
            <Stop offset="0%" stopColor={primary} stopOpacity={0.3} />
            <Stop offset="100%" stopColor={primary} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="blobB" cx="82%" cy="88%" r="55%">
            <Stop offset="0%" stopColor={secondary} stopOpacity={0.26} />
            <Stop offset="100%" stopColor={secondary} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#blobA)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#blobB)" />
      </Svg>
    </View>
  );
});

const OTP_TTL_SECONDS = 120;

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// ── Screen ────────────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const { colors } = useTheme();
  const { requestLoginOtp, verifyLoginOtp } = useAuth();
  const router = useRouter();

  const blue = colors.primary; // brand fill — badges, progress
  const blueDark = colors.primaryDark; // readable accent — text/icons/borders on the page
  const onPrimary = colors.primaryText; // content drawn on top of a `blue` fill
  const buttonBg = colors.primary; // Thunder Black in light mode, white in dark mode — matches web buttons
  const buttonFg = colors.primaryText; // content drawn on top of `buttonBg`

  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [focused, setFocused] = useState(false);
  const [otpFocused, setOtpFocused] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(0);

  const otpInputRef = useRef<TextInput>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
    if (step === "otp") {
      setTimeout(() => otpInputRef.current?.focus(), 250);
    }
  }, [step, fadeAnim]);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const startCountdown = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimer(OTP_TTL_SECONDS);
    intervalRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendCode = async () => {
    if (sending || !emailValid) {
      if (!emailValid) setError("Enter a valid email address.");
      return;
    }
    setError("");
    setSending(true);
    console.log("[login] requesting OTP for", email.trim());
    const result = await requestLoginOtp(email.trim());
    console.log("[login] requestLoginOtp result:", result);
    setSending(false);
    if (!result.ok) {
      console.log("[login] OTP send failed:", result.message);
      setError(result.message);
      return;
    }
    console.log("[login] OTP sent successfully");
    setOtp("");
    setStep("otp");
    startCountdown();
  };

  const handleResend = async () => {
    if (resending || timer > 0) return;
    setError("");
    setResending(true);
    console.log("[login] resending OTP for", email.trim());
    const result = await requestLoginOtp(email.trim());
    console.log("[login] resend OTP result:", result);
    setResending(false);
    if (!result.ok) {
      console.log("[login] OTP resend failed:", result.message);
      setError(result.message);
      return;
    }
    console.log("[login] OTP resent successfully");
    setOtp("");
    startCountdown();
  };

  const handleVerify = async (code: string) => {
    if (verifying || code.length !== 6) return;
    setError("");
    setVerifying(true);
    console.log("[login] verifying OTP", code, "for", email.trim());
    const result = await verifyLoginOtp(email.trim(), code);
    console.log("[login] verifyLoginOtp result:", result);
    setVerifying(false);
    if (!result.ok) {
      console.log("[login] OTP verify failed:", result.message);
      setError(result.message);
      return;
    }
    console.log("[login] OTP verified, navigating to tabs");
    router.replace("/(tabs)");
  };

  const handleOtpChange = (v: string) => {
    const digits = v.replace(/\D/g, "").slice(0, 6);
    setOtp(digits);
    setError("");
  };

  const handleChangeEmail = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimer(0);
    setOtp("");
    setError("");
    setStep("email");
  };

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <AmbientBackground primary={blue} secondary={blueDark} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Header ── */}
          <View style={s.header}>
            <View
              style={[
                s.logoBadge,
                { backgroundColor: blue, shadowColor: blue },
              ]}
            >
              <LogoMark size={26} color={onPrimary} />
            </View>
            <Text style={[s.title, { color: colors.text }]}>
              {step === "email" ? "Welcome Back" : "Enter Your Code"}
            </Text>
            <Text style={[s.subtitle, { color: colors.textMuted }]}>
              {step === "email"
                ? "Enter your email and we'll send you a sign-in code"
                : `We've sent a 6-digit code to ${email.trim()}`}
            </Text>
          </View>

          {/* ── Card ── */}
          <Animated.View style={[s.card, { opacity: fadeAnim }]}>
            {step === "email" ? (
              <>
                <View style={s.field}>
                  <Text style={[s.label, { color: colors.textMuted }]}>
                    Email
                  </Text>
                  <View
                    style={[
                      s.inputRow,
                      {
                        borderColor: focused ? blueDark : colors.border,
                        backgroundColor: colors.background,
                      },
                    ]}
                  >
                    <EmailIcon color={focused ? blueDark : colors.textMuted} />
                    <TextInput
                      style={[s.input, { color: colors.text }]}
                      placeholder="example@gmail.com"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={email}
                      onChangeText={(v) => {
                        setEmail(v);
                        setError("");
                      }}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                      returnKeyType="send"
                      onSubmitEditing={handleSendCode}
                      autoFocus
                    />
                  </View>
                </View>

                {!!error && (
                  <View
                    style={[
                      s.errorBox,
                      { backgroundColor: colors.danger + "15" },
                    ]}
                  >
                    <Text style={[s.errorText, { color: colors.danger }]}>
                      {error}
                    </Text>
                  </View>
                )}

                <Pressable
                  onPress={handleSendCode}
                  disabled={!emailValid || sending}
                  style={s.ctaWrap}
                >
                  <LinearGradient
                    colors={
                      emailValid || sending
                        ? [buttonBg, buttonBg]
                        : [colors.border, colors.border]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={s.ctaBtn}
                  >
                    {sending ? (
                      <ActivityIndicator color={buttonFg} />
                    ) : (
                      <>
                        <Text style={[s.ctaText, { color: buttonFg }]}>Send Code</Text>
                        <LoginIcon color={buttonFg} />
                      </>
                    )}
                  </LinearGradient>
                </Pressable>
              </>
            ) : (
              <>
                <View style={s.shieldWrap}>
                  <View
                    style={[s.shieldBadge, { backgroundColor: blue + "1a" }]}
                  >
                    <ShieldIcon color={blueDark} />
                  </View>
                </View>

                <View style={s.field}>
                  <TextInput
                    ref={otpInputRef}
                    style={[
                      s.otpInput,
                      {
                        color: colors.text,
                        borderColor: otpFocused ? blueDark : colors.border,
                        backgroundColor: colors.background,
                      },
                    ]}
                    placeholder="123456"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="number-pad"
                    value={otp}
                    onChangeText={handleOtpChange}
                    onFocus={() => setOtpFocused(true)}
                    onBlur={() => setOtpFocused(false)}
                    maxLength={6}
                    textAlign="center"
                    returnKeyType="done"
                    onSubmitEditing={() => handleVerify(otp)}
                  />

                  <View style={s.timerRow}>
                    {timer > 0 ? (
                      <Text style={[s.timerText, { color: blueDark }]}>
                        Code expires in {formatTime(timer)}
                      </Text>
                    ) : (
                      <Text style={[s.timerText, { color: colors.danger }]}>
                        Code expired
                      </Text>
                    )}
                    <Pressable onPress={handleResend} disabled={resending || timer > 0}>
                      <Text
                        style={[
                          s.resendText,
                          {
                            color: timer > 0 ? colors.textMuted : blueDark,
                            opacity: resending ? 0.6 : 1,
                          },
                        ]}
                      >
                        {resending ? "Sending…" : "Resend Code"}
                      </Text>
                    </Pressable>
                  </View>
                </View>

                {!!error && (
                  <View
                    style={[
                      s.errorBox,
                      { backgroundColor: colors.danger + "15" },
                    ]}
                  >
                    <Text style={[s.errorText, { color: colors.danger }]}>
                      {error}
                    </Text>
                  </View>
                )}

                <Pressable
                  onPress={() => handleVerify(otp)}
                  disabled={(otp.length !== 6 && !verifying) || verifying}
                  style={s.ctaWrap}
                >
                  <LinearGradient
                    colors={
                      otp.length === 6 || verifying
                        ? [buttonBg, buttonBg]
                        : [colors.border, colors.border]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={s.ctaBtn}
                  >
                    {verifying ? (
                      <ActivityIndicator color={buttonFg} />
                    ) : (
                      <>
                        <Text style={[s.ctaText, { color: buttonFg }]}>Verify & Sign In</Text>
                        <LoginIcon color={buttonFg} />
                      </>
                    )}
                  </LinearGradient>
                </Pressable>

                <Pressable
                  onPress={handleChangeEmail}
                  disabled={verifying}
                  style={s.changeEmailWrap}
                >
                  <Text style={[s.changeEmailText, { color: colors.textMuted }]}>
                    Wrong email?{" "}
                    <Text style={{ color: blueDark, fontWeight: "700" }}>
                      Change it
                    </Text>
                  </Text>
                </Pressable>
              </>
            )}
          </Animated.View>

          {/* ── Footer note ── */}
          <Text style={[s.footNote, { color: colors.textMuted }]}>
            {"Don't have an account? "}
            <Text
              style={{ color: blueDark, fontWeight: "700" }}
              onPress={() => Linking.openURL(config.webUrl)}
              accessibilityRole="link"
            >
              Sign up at goconverto.com
            </Text>
          </Text>
          <Text style={[s.footNote, { color: colors.textMuted, marginTop: 6 }]}>
            Protected by secure, encrypted sign-in.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },

  // Header
  header: { alignItems: "center", marginBottom: 28 },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 12,
  },

  // Card
  card: {
    padding: 10,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 6,
  },

  field: { marginBottom: 18 },
  label: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    height: 52,
    paddingHorizontal: 14,
  },
  input: { letterSpacing: 0, flex: 1, fontSize: 15, height: "100%" },

  // OTP step
  shieldWrap: { alignItems: "center", marginBottom: 20 },
  shieldBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  otpInput: {
    height: 64,
    borderRadius: 14,
    borderWidth: 1.5,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: 10,
  },
  timerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  timerText: { fontSize: 12.5, fontWeight: "600" },
  resendText: { fontSize: 12.5, fontWeight: "800" },
  changeEmailWrap: { marginTop: 16, alignItems: "center" },
  changeEmailText: { fontSize: 13, fontWeight: "500" },

  errorBox: { borderRadius: 12, padding: 12, marginBottom: 16 },
  errorText: { fontSize: 12.5, fontWeight: "600", lineHeight: 18 },

  // CTA
  ctaWrap: { marginTop: 6, borderRadius: 16, overflow: "hidden" },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
  },
  ctaText: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  // Footer
  footNote: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 24,
    lineHeight: 18,
  },
});
