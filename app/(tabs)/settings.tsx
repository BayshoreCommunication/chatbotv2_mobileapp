import { Text } from "@/components";
import { PressableScale, sectionEntering } from "@/components/motion";
import { AccountDetailsView } from "@/components/userSettings/AccountDetailsView";
import { config } from "@/constants/config";
import { useAuth } from "@/store/AuthContext";
import { useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const { colors, setMode, mode } = useTheme();
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(250)} style={s.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[s.headerTitle, { color: colors.text }]}>Settings</Text>
            <Text style={[s.headerSubtitle, { color: colors.textMuted }]}>
              Manage your preferences
            </Text>
          </View>
        </Animated.View>

        {/* Appearance */}
        <Animated.View entering={sectionEntering(0)} style={[s.card, { backgroundColor: colors.surface }]}>
          <Text variant="h3" style={{ marginBottom: 14 }}>
            🎨 Appearance
          </Text>
          <View style={s.row}>
            {(["light", "dark", "system"] as const).map((m) => (
              <PressableScale
                key={m}
                onPress={() => setMode(m)}
                accessibilityRole="button"
                accessibilityState={{ selected: mode === m }}
                style={[
                  s.modeBtn,
                  {
                    borderColor: mode === m ? colors.primary : colors.border,
                    backgroundColor:
                      mode === m ? colors.primaryLight : colors.background,
                  },
                ]}
              >
                <Text style={{ fontSize: 16 }}>
                  {m === "light" ? "☀️" : m === "dark" ? "🌙" : "📱"}
                </Text>
                <Text
                  style={{
                    color: mode === m ? colors.primary : colors.text,
                    fontWeight: mode === m ? "700" : "500",
                    fontSize: 12,
                    textTransform: "capitalize",
                    marginTop: 4,
                  }}
                >
                  {m}
                </Text>
              </PressableScale>
            ))}
          </View>
        </Animated.View>

        {/* Account */}
        <Animated.View entering={sectionEntering(1)}>
          <Text variant="h3" style={{ marginBottom: 14 }}>
            👤 Account
          </Text>
        </Animated.View>
        <AccountDetailsView />

        {/* Sign out */}
        <PressableScale
          onPress={handleLogout}
          scaleTo={0.97}
          style={[
            s.card,
            s.logoutBtn,
            { borderColor: "#ef444433", backgroundColor: "#fff5f5" },
          ]}
        >
          <Text
            style={{
              color: "#ef4444",
              fontWeight: "800",
              fontSize: 15,
              textAlign: "center",
            }}
          >
            Sign Out
          </Text>
        </PressableScale>

        {/* About */}
        <Text
          variant="caption"
          style={{ color: colors.textMuted, textAlign: "center", marginTop: 4 }}
        >
          GoConverto App · Version {config.appVersion}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 100 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  headerTitle: { fontSize: 20, fontWeight: "800" },
  headerSubtitle: { fontSize: 12, marginTop: 2 },

  card: { borderRadius: 18, padding: 18, marginBottom: 14 },
  logoutBtn: {
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  row: { flexDirection: "row", gap: 10 },
  modeBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
