import { useTheme } from "@/theme";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";
import { AnalyticsLineChart, ChartPoint } from "@/components/AnalyticsLineChart";

// ── Icons ─────────────────────────────────────────────────────────────────────
function BellIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M13.73 21a2 2 0 0 1-3.46 0" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}
function UserIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={1.8} />
      <Path d="M4 20c0-3.3 3.6-5 8-5s8 1.7 8 5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}
function PhoneIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="7" y="2" width="10" height="20" rx="2" stroke={color} strokeWidth={1.8} />
      <Path d="M11 18h2" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}
function DataIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Ellipse cx="12" cy="5" rx="8" ry="3" stroke={color} strokeWidth={1.8} />
      <Path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" stroke={color} strokeWidth={1.8} />
      <Path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}
function FileIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M14 2v5h5" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}
function MessageIcon({ color }: { color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
function TrendingUpIcon({ color }: { color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M3 17l6-6 4 4 8-8" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M15 7h6v6" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function CheckIcon({ color }: { color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} />
      <Path d="M8 12l3 3 5-6" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function DollarIcon({ color }: { color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 7v10M15 9.5c0-1.4-1.3-2.5-3-2.5s-3 1-3 2.5 1.3 2 3 2.5 3 1.1 3 2.5-1.3 2.5-3 2.5-3-1.1-3-2.5"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ── Demo data ────────────────────────────────────────────────────────────────
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CHART_THIS_YEAR = MONTHS.map((label, i) => ({
  label,
  chats: Math.round(35 + Math.sin(i / 1.8) * 18 + i * 2.2),
  visitors: Math.round(70 + Math.cos(i / 2.2) * 25 + i * 4),
}));

const CHART_LAST_YEAR = MONTHS.map((label, i) => ({
  label,
  chats: Math.round(25 + Math.sin(i / 1.8) * 14 + i * 1.6),
  visitors: Math.round(50 + Math.cos(i / 2.2) * 18 + i * 3),
}));

const NOTIFICATIONS = [
  { id: 1, title: "New message from John Doe", time: "Just now", Icon: MessageIcon },
  { id: 2, title: "New user registered", time: "5 minutes ago", Icon: UserIcon },
  { id: 3, title: "System update completed", time: "1 hour ago", Icon: CheckIcon },
  { id: 4, title: "Payment received", time: "2 hours ago", Icon: DollarIcon },
  { id: 5, title: "New lead generated", time: "3 hours ago", Icon: TrendingUpIcon },
];

const ACTIVE_USERS = [
  { id: 1, name: "John Doe", initials: "JD", active: true },
  { id: 2, name: "Jane Smith", initials: "JS", active: true },
  { id: 3, name: "Mike Johnson", initials: "MJ", active: false },
  { id: 4, name: "Sarah Wilson", initials: "SW", active: true },
  { id: 5, name: "David Brown", initials: "DB", active: true },
];

// ─── main screen ────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { colors } = useTheme();

  const [selectedPeriod, setSelectedPeriod] = useState<"year" | "last-year">("year");
  const [selectedTab, setSelectedTab] = useState<"total-chat" | "total-visitors">("total-chat");

  // Incremented every time this screen comes into focus (splash→dashboard,
  // login→dashboard, tab switch back, etc.). The chart uses this to know
  // when to play the grow-from-bottom animation.
  const [chartAnimKey, setChartAnimKey] = useState(0);
  useFocusEffect(
    useCallback(() => {
      setChartAnimKey((k) => k + 1);
    }, []),
  );

  // Animated sliding underline for the chart tabs
  const tabLayoutsRef = useRef<Record<"total-chat" | "total-visitors", { x: number; width: number }>>({
    "total-chat": { x: 0, width: 0 },
    "total-visitors": { x: 0, width: 0 },
  });
  const underlineX = useRef(new Animated.Value(0)).current;
  const underlineW = useRef(new Animated.Value(0)).current;
  const underlineReady = useRef(false);

  const handleTabLayout = (tab: "total-chat" | "total-visitors") => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    tabLayoutsRef.current[tab] = { x, width };
    if (tab === selectedTab && !underlineReady.current) {
      underlineX.setValue(x);
      underlineW.setValue(width);
      underlineReady.current = true;
    }
  };

  useEffect(() => {
    const layout = tabLayoutsRef.current[selectedTab];
    if (!underlineReady.current || layout.width === 0) return;
    Animated.parallel([
      Animated.spring(underlineX, { toValue: layout.x, useNativeDriver: false, bounciness: 0 }),
      Animated.spring(underlineW, { toValue: layout.width, useNativeDriver: false, bounciness: 0 }),
    ]).start();
  }, [selectedTab, underlineX, underlineW]);

  const chartSource = selectedPeriod === "year" ? CHART_THIS_YEAR : CHART_LAST_YEAR;
  // useMemo keeps chartData reference stable between unrelated re-renders so
  // the chart's useEffect only fires when the selection actually changes.
  const chartData = useMemo<ChartPoint[]>(
    () =>
      chartSource.map((b) => ({
        label: b.label,
        value: selectedTab === "total-chat" ? b.chats : b.visitors,
      })),
    [chartSource, selectedTab],
  );

  const stats = [
    {
      title: "Total Users",
      value: "12.4K",
      subtitle: "1.2K new this month",
      Icon: UserIcon,
      tint: colors.primaryLight,
      iconColor: colors.primary,
    },
    {
      title: "API Calls",
      value: "8.9K",
      subtitle: "+12.5% vs prev 30d",
      Icon: PhoneIcon,
      tint: "#F3E8FF",
      iconColor: "#9333EA",
    },
    {
      title: "Storage Used",
      value: "3.2K",
      subtitle: "Vector embeddings",
      Icon: DataIcon,
      tint: "#DCFCE7",
      iconColor: "#16A34A",
    },
    {
      title: "Documents",
      value: "248",
      subtitle: "Pages crawled",
      Icon: FileIcon,
      tint: "#FFEDD5",
      iconColor: "#EA580C",
    },
  ];

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.scroll, { paddingBottom: 100 }]}
      >
        {/* ── Header ── */}
        <View style={s.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[s.headerTitle, { color: colors.text }]}>Analytics</Text>
            <Text style={[s.headerSubtitle, { color: colors.textMuted }]}>
              Track your chatbot's performance and activity
            </Text>
          </View>
          <Pressable style={[s.bellBtn, { backgroundColor: colors.primaryLight }]}>
            <BellIcon color={colors.primary} />
          </Pressable>
        </View>

        {/* ── Stats grid ── */}
        <View style={s.statsGrid}>
          {stats.map((stat) => (
            <View
              key={stat.title}
              style={[s.statCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
            >
              <View style={[s.statIconWrap, { backgroundColor: stat.tint }]}>
                <stat.Icon color={stat.iconColor} />
              </View>
              <Text style={[s.statValue, { color: colors.text }]}>{stat.value}</Text>
              <Text style={[s.statTitle, { color: colors.text }]}>{stat.title}</Text>
              <Text style={[s.statSubtitle, { color: colors.textMuted }]}>{stat.subtitle}</Text>
            </View>
          ))}
        </View>

        {/* ── Chart card ── */}
        <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <View style={[s.tabsRow, { borderBottomColor: colors.border }]}>
            <Pressable
              onPress={() => setSelectedTab("total-chat")}
              onLayout={handleTabLayout("total-chat")}
              style={s.tabBtn}
            >
              <Text
                style={[
                  s.tabText,
                  { color: selectedTab === "total-chat" ? colors.text : colors.textMuted },
                ]}
              >
                Total Chat
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSelectedTab("total-visitors")}
              onLayout={handleTabLayout("total-visitors")}
              style={s.tabBtn}
            >
              <Text
                style={[
                  s.tabText,
                  { color: selectedTab === "total-visitors" ? colors.text : colors.textMuted },
                ]}
              >
                Total Visitors
              </Text>
            </Pressable>
            <Animated.View
              style={[
                s.tabUnderline,
                { backgroundColor: colors.text, left: underlineX, width: underlineW },
              ]}
            />
          </View>

          <View style={s.periodRow}>
            <Pressable onPress={() => setSelectedPeriod("year")} style={s.periodOption}>
              <View
                style={[
                  s.radio,
                  { borderColor: colors.border },
                  selectedPeriod === "year" && { borderColor: colors.primary, borderWidth: 5 },
                ]}
              />
              <Text style={[s.periodText, { color: colors.textMuted }]}>This year</Text>
            </Pressable>
            <Pressable onPress={() => setSelectedPeriod("last-year")} style={s.periodOption}>
              <View
                style={[
                  s.radio,
                  { borderColor: colors.border },
                  selectedPeriod === "last-year" && { borderColor: colors.primary, borderWidth: 5 },
                ]}
              />
              <Text style={[s.periodText, { color: colors.textMuted }]}>Last year</Text>
            </Pressable>
          </View>

          <AnalyticsLineChart animKey={chartAnimKey} data={chartData} color={colors.primary} />
        </View>

        {/* ── Notifications ── */}
        <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <Text style={[s.sectionTitle, { color: colors.text }]}>Notifications</Text>
          {NOTIFICATIONS.map((n) => (
            <View key={n.id} style={s.listRow}>
              <View style={[s.listIconWrap, { backgroundColor: colors.surface }]}>
                <n.Icon color={colors.textMuted} />
              </View>
              <View style={s.listTextWrap}>
                <Text style={[s.listTitle, { color: colors.text }]} numberOfLines={1}>
                  {n.title}
                </Text>
                <Text style={[s.listSubtitle, { color: colors.textMuted }]}>{n.time}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ── Active ── */}
        <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <Text style={[s.sectionTitle, { color: colors.text }]}>Active</Text>
          {ACTIVE_USERS.map((u) => (
            <View key={u.id} style={s.listRow}>
              <View style={s.badgeWrap}>
                <View style={[s.badge, { backgroundColor: colors.surface }]}>
                  <Text style={[s.badgeText, { color: colors.text }]}>{u.initials}</Text>
                </View>
                <View
                  style={[
                    s.statusDot,
                    {
                      backgroundColor: u.active ? colors.success : colors.textMuted,
                      borderColor: colors.surfaceElevated,
                    },
                  ]}
                />
              </View>
              <Text style={[s.listTitle, { color: colors.text }]}>{u.name}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── styles ─────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 8 },

  // Header
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerTitle: { fontSize: 20, fontWeight: "800" },
  headerSubtitle: { fontSize: 12, marginTop: 2 },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  // Stats grid
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  statCard: {
    width: "48%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statValue: { fontSize: 22, fontWeight: "800", marginBottom: 2 },
  statTitle: { fontSize: 12, fontWeight: "700", marginBottom: 2 },
  statSubtitle: { fontSize: 11 },

  // Generic card
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },

  // Chart tabs
  tabsRow: {
    flexDirection: "row",
    gap: 24,
    borderBottomWidth: 1,
    marginBottom: 16,
    position: "relative",
  },
  tabBtn: { paddingBottom: 10 },
  tabText: { fontSize: 14, fontWeight: "700" },
  tabUnderline: {
    position: "absolute",
    bottom: 0,
    height: 2,
    borderRadius: 1,
  },

  // Period radios
  periodRow: { flexDirection: "row", gap: 20, marginBottom: 16 },
  periodOption: { flexDirection: "row", alignItems: "center", gap: 8 },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  periodText: { fontSize: 13 },

  // Lists (notifications / active)
  sectionTitle: { fontSize: 16, fontWeight: "800", marginBottom: 14 },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  listIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  listTextWrap: { flex: 1 },
  listTitle: { fontSize: 13, fontWeight: "600" },
  listSubtitle: { fontSize: 11, marginTop: 2 },

  // Active badges
  badgeWrap: { width: 40, height: 40 },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 11, fontWeight: "800" },
  statusDot: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
});
