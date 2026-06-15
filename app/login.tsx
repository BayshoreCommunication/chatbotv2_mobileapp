import { useAuth } from "@/store/AuthContext";
import { useTheme } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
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
function LockIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Rect
        x="4"
        y="10"
        width="16"
        height="10"
        rx="2.5"
        stroke={color}
        strokeWidth={1.8}
      />
      <Path
        d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M12 14.2v1.6"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}
function EyeIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"
        stroke={color}
        strokeWidth={1.8}
      />
    </Svg>
  );
}
function EyeOffIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 3l18 18"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M9.6 5.4A10.7 10.7 0 0 1 12 5c6.5 0 10.5 7 10.5 7a13 13 0 0 1-2.7 3.4M6.4 6.8C3.3 8.8 1.5 12 1.5 12s4 7 10.5 7c1.3 0 2.5-.2 3.6-.6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9.5 9.8a3 3 0 0 0 4.2 4.2"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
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

// ── Screen ────────────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const { colors } = useTheme();
  const { signin } = useAuth();
  const router = useRouter();

  const blue = colors.primary;
  const blueDark = colors.primaryDark;

  const [email, setEmail] = useState("arsahak@gmail.com");
  const [password, setPassword] = useState("12345678");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<"email" | "password" | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit = emailValid && password.length >= 6 && !loading;

  const handleSignIn = async () => {
    if (loading) return;
    if (!emailValid || password.length < 6) {
      setError(
        "Enter a valid email and a password with at least 6 characters.",
      );
      return;
    }
    setError("");
    setLoading(true);
    const result = await signin(email.trim(), password);
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.replace("/(tabs)");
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
              <LogoMark size={26} color="#fff" />
            </View>
            <Text style={[s.title, { color: colors.text }]}>Welcome Back</Text>
            <Text style={[s.subtitle, { color: colors.textMuted }]}>
              Enter your credentials to access your account
            </Text>
          </View>

          {/* ── Card ── */}
          <View style={[s.card]}>
            {/* Email */}
            <View style={s.field}>
              <Text style={[s.label, { color: colors.textMuted }]}>Email</Text>
              <View
                style={[
                  s.inputRow,
                  {
                    borderColor: focused === "email" ? blue : colors.border,
                    backgroundColor: colors.background,
                  },
                ]}
              >
                <EmailIcon
                  color={focused === "email" ? blue : colors.textMuted}
                />
                <TextInput
                  style={[s.input, { color: colors.text }]}
                  placeholder="name@example.com"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    setError("");
                  }}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Password */}
            <View style={s.field}>
              <Text style={[s.label, { color: colors.textMuted }]}>
                Password
              </Text>
              <View
                style={[
                  s.inputRow,
                  {
                    borderColor: focused === "password" ? blue : colors.border,
                    backgroundColor: colors.background,
                  },
                ]}
              >
                <LockIcon
                  color={focused === "password" ? blue : colors.textMuted}
                />
                <TextInput
                  style={[s.input, { color: colors.text }]}
                  placeholder="••••••••"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={(v) => {
                    setPassword(v);
                    setError("");
                  }}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  returnKeyType="done"
                  onSubmitEditing={handleSignIn}
                />
                <Pressable
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={8}
                >
                  {showPassword ? (
                    <EyeOffIcon color={colors.textMuted} />
                  ) : (
                    <EyeIcon color={colors.textMuted} />
                  )}
                </Pressable>
              </View>
            </View>

            {/* Error message */}
            {!!error && (
              <View
                style={[s.errorBox, { backgroundColor: colors.danger + "15" }]}
              >
                <Text style={[s.errorText, { color: colors.danger }]}>
                  {error}
                </Text>
              </View>
            )}

            {/* Submit */}
            <Pressable
              onPress={handleSignIn}
              disabled={!canSubmit && !loading}
              style={s.ctaWrap}
            >
              <LinearGradient
                colors={
                  canSubmit || loading
                    ? [blue, blueDark]
                    : [colors.border, colors.border]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={s.ctaBtn}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text style={s.ctaText}>Sign In</Text>
                    <LoginIcon color="#fff" />
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </View>

          {/* ── Footer note ── */}
          <Text style={[s.footNote, { color: colors.textMuted }]}>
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
  input: { flex: 1, fontSize: 15, height: "100%" },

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
    color: "#fff",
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
