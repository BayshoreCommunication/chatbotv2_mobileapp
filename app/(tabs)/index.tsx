import { useTheme } from "@/theme";
import { useAuth } from "@/store/AuthContext";
import { useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  LayoutChangeEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Reanimated from "react-native-reanimated";
import {
  AnimatedModal,
  itemEntering,
  PressableScale,
  sectionEntering,
  swapEntering,
} from "@/components/motion";
import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";
import { AnalyticsLineChart, ChartPoint } from "@/components/AnalyticsLineChart";
import { SkeletonBlock } from "@/components/Skeleton";
import { ChartSkeleton } from "@/components/ChartSkeleton";
import {
  DashboardSummary,
  ChartBucket,
  VisitorStats,
  RecentSession,
  LeadCategory,
  getDashboardSummary,
  getDashboardChart,
  getDashboardVisitors,
  getDashboardRecentSessions,
  getDashboardLeadCategories,
} from "@/lib/dashboard";
import {
  Notification,
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
} from "@/lib/notifications";
import { getSubscriptionStatus } from "@/lib/subscription";
import { getUserProfile } from "@/lib/userProfile";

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
function ClockIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} />
      <Path d="M12 7v5l3 3" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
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
function DollarIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2v20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path
        d="M17 6.5c0-1.9-2.2-3.5-5-3.5s-5 1.6-5 3.5S9.2 10 12 10s5 1.6 5 3.5-2.2 3.5-5 3.5-5-1.6-5-3.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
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
function FileIcon({ color }: { color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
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

// ── Helpers ───────────────────────────────────────────────────────────────────
const AVG_HANDLE_TIME_MINUTES = 8;

// Estimated fully-loaded hourly staff cost by industry — mirrors the web
// dashboard's Cost vs. Value banner (rough US averages for the role that
// would otherwise field these inquiries, not the company's own billing rate).
const HOURLY_RATE_BY_COMPANY_TYPE: Record<string, number> = {
  "law-firm": 65,
  "healthcare-company": 45,
  "realestate-company": 40,
  "consultancy-company": 55,
  "agency-company": 40,
  "tech-company": 45,
  other: 35,
};
const DEFAULT_HOURLY_RATE = 35;

// Estimated value of a single captured lead — flat across every org by
// design, same as web.
const LEAD_VALUE_USD = 100;

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
}

function fmtMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${Math.round(n).toLocaleString()}`;
}

function deltaLabel(pct: number): string {
  if (pct > 0) return `+${pct}% vs prev 30d`;
  if (pct < 0) return `${pct}% vs prev 30d`;
  return "No change vs prev 30d";
}

function timeAgo(iso: string | null, nowMs: number): string {
  if (!iso) return "";
  const diffMs = nowMs - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// ─── main screen ────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { colors } = useTheme();
  const { user, accessToken } = useAuth();
  const companyId = user?.id ?? null;

  const [selectedPeriod, setSelectedPeriod] = useState<"year" | "last-year">("year");
  const [selectedTab, setSelectedTab] = useState<"total-chat" | "total-visitors">("total-chat");

  // ── Real data state ──
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [chartThisYear, setChartThisYear] = useState<ChartBucket[]>([]);
  const [chartLastYear, setChartLastYear] = useState<ChartBucket[]>([]);
  const [visitors, setVisitors] = useState<VisitorStats | null>(null);
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [leadCategories, setLeadCategories] = useState<LeadCategory[]>([]);
  const [companyType, setCompanyType] = useState<string | null>(null);
  const [monthlyPrice, setMonthlyPrice] = useState(0);
  const hasLoadedOnceRef = useRef(false);

  const loadDashboard = useCallback(async () => {
    if (!companyId) return;
    if (accessToken) {
      getUserProfile(accessToken).then((res) => {
        if (res.ok) setCompanyType(res.data.companyType);
      });
    }
    getSubscriptionStatus(companyId).then((res) => {
      if (res.ok) setMonthlyPrice(res.data.payment_amount);
    });
    const [summaryRes, chartThisRes, chartLastRes, visitorsRes, recentRes, leadCatRes] =
      await Promise.all([
        getDashboardSummary(companyId),
        getDashboardChart(companyId, "monthly", 12, 0),
        getDashboardChart(companyId, "monthly", 12, 1),
        getDashboardVisitors(companyId),
        getDashboardRecentSessions(companyId, 5),
        getDashboardLeadCategories(companyId, 8),
      ]);

    if (summaryRes.ok) setSummary(summaryRes.data);
    if (chartThisRes.ok) setChartThisYear(chartThisRes.data);
    if (chartLastRes.ok) setChartLastYear(chartLastRes.data);
    if (visitorsRes.ok) setVisitors(visitorsRes.data);
    if (recentRes.ok) setRecentSessions(recentRes.data);
    if (leadCatRes.ok) setLeadCategories(leadCatRes.data);
  }, [companyId, accessToken]);

  // Incremented every time this screen comes into focus (splash→dashboard,
  // login→dashboard, tab switch back, etc.). The chart uses this to know
  // when to play the grow-from-bottom animation. Also re-fetches data
  // silently (no skeleton flash) so the screen stays fresh on return.
  const [chartAnimKey, setChartAnimKey] = useState(0);
  useFocusEffect(
    useCallback(() => {
      setChartAnimKey((k) => k + 1);
      if (hasLoadedOnceRef.current) {
        loadDashboard();
      }
    }, [loadDashboard]),
  );

  useEffect(() => {
    if (!companyId) return;
    (async () => {
      await loadDashboard();
      hasLoadedOnceRef.current = true;
      setLoading(false);
    })();
  }, [companyId, loadDashboard]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  }, [loadDashboard]);

  // ── Notifications (bell) ──
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifList, setNotifList] = useState<Notification[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timeout = setTimeout(tick, 0);
    const interval = setInterval(tick, 60000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    const fetchCount = async () => {
      const res = await getUnreadNotificationCount(accessToken);
      if (!cancelled && res.ok) setUnreadCount(res.data.count);
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [accessToken]);

  const handleOpenNotifications = async () => {
    setNotifOpen(true);
    if (!accessToken) return;
    setNotifLoading(true);
    const res = await getNotifications(accessToken);
    if (res.ok) setNotifList(res.data);
    setNotifLoading(false);

    if (unreadCount > 0) {
      setUnreadCount(0);
      await markAllNotificationsRead(accessToken);
    }
  };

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

  const chartSource = selectedPeriod === "year" ? chartThisYear : chartLastYear;
  // useMemo keeps chartData reference stable between unrelated re-renders so
  // the chart's useEffect only fires when the selection actually changes.
  const chartData = useMemo<ChartPoint[]>(
    () =>
      chartSource.map((b) => ({
        label: b.label,
        value: selectedTab === "total-chat" ? b.sessions : b.visitors,
      })),
    [chartSource, selectedTab],
  );

  const hoursSaved = summary
    ? Math.round((summary.total_sessions * AVG_HANDLE_TIME_MINUTES) / 60)
    : 0;

  const hourlyRate = companyType
    ? (HOURLY_RATE_BY_COMPANY_TYPE[companyType] ?? DEFAULT_HOURLY_RATE)
    : DEFAULT_HOURLY_RATE;
  const dollarsSaved = hoursSaved * hourlyRate;

  const totalLeads = summary?.total_leads ?? 0;
  const leadValue = totalLeads * LEAD_VALUE_USD;

  const totalValue = dollarsSaved + leadValue;
  const roiMultiple = monthlyPrice > 0 ? totalValue / monthlyPrice : null;
  const showValueBanner = !!summary && summary.total_sessions > 0;

  const stats = [
    {
      title: "Website Visitors",
      value: fmt(visitors?.total_visitors ?? 0),
      subtitle: visitors ? `${fmt(visitors.new_visitors_30d)} new this month` : "People who visited your site",
      Icon: UserIcon,
      tint: colors.primaryLight,
      iconColor: colors.primary,
    },
    {
      title: "Conversations",
      value: fmt(summary?.total_sessions ?? 0),
      subtitle: summary ? deltaLabel(summary.deltas.sessions_pct) : "Chats your AI has handled",
      Icon: PhoneIcon,
      tint: "#F3E8FF",
      iconColor: "#9333EA",
    },
    {
      title: "Leads Captured",
      value: fmt(summary?.total_leads ?? 0),
      subtitle: summary ? deltaLabel(summary.deltas.leads_pct) : "Visitors who left contact info",
      Icon: DataIcon,
      tint: "#DCFCE7",
      iconColor: "#16A34A",
    },
    {
      title: "Hours Saved",
      value: `${fmt(hoursSaved)}h`,
      subtitle: `~${AVG_HANDLE_TIME_MINUTES} min saved per chat`,
      Icon: ClockIcon,
      tint: "#FFEDD5",
      iconColor: "#EA580C",
    },
  ];

  // Recent activity — real session/lead events. No fake fallback rows: an
  // empty state is shown instead of fabricated data when there's none yet.
  const recentActivity = recentSessions.map((s) => ({
    id: s.session_id,
    title: s.lead_name
      ? `${s.lead_name} — ${s.last_message.slice(0, 50)}`
      : s.last_message.slice(0, 60) || "New conversation",
    time: now !== null ? timeAgo(s.updated_at, now) : "",
    Icon: s.lead_captured ? TrendingUpIcon : MessageIcon,
  }));

  // Bot performance — plain-language health metrics, mirroring the web
  // dashboard's "Bot Performance" sidebar card.
  const botPerformance = summary
    ? [
        { id: "kb", initials: `${summary.kb_score.toFixed(0)}%`, name: "Knowledge base ready", active: summary.kb_score > 50 },
        { id: "returning", initials: fmt(visitors?.returning_visitors ?? 0), name: "Returning visitors", active: true },
        { id: "messages", initials: fmt(summary.total_messages), name: "Messages exchanged", active: true },
        { id: "trains", initials: String(summary.total_train_runs), name: "Times you've trained your bot", active: summary.total_train_runs > 0 },
      ]
    : [];

  const showSkeleton = loading;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.scroll, { paddingBottom: 100 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* ── Header ── */}
        <Reanimated.View entering={sectionEntering(0)} style={s.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[s.headerTitle, { color: colors.text }]}>Analytics</Text>
            <Text style={[s.headerSubtitle, { color: colors.textMuted }]}>
              Track your chatbot's performance and activity
            </Text>
          </View>
          <PressableScale
            scaleTo={0.88}
            style={[s.bellBtn, { backgroundColor: colors.primaryLight }]}
            onPress={handleOpenNotifications}
            accessibilityLabel="Notifications"
          >
            <BellIcon color={colors.primary} />
            {unreadCount > 0 && (
              <View style={[s.badge, { borderColor: colors.background }]}>
                <Text style={s.badgeCount}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
              </View>
            )}
          </PressableScale>
        </Reanimated.View>

        {/* ── Value delivered banner ── */}
        {showSkeleton ? (
          <View style={[s.valueBanner, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <View style={s.valueHeaderRow}>
              <View style={{ flex: 1, gap: 8 }}>
                <SkeletonBlock style={{ width: 140, height: 11 }} />
                <SkeletonBlock style={{ width: 120, height: 26 }} />
              </View>
              <SkeletonBlock style={{ width: 90, height: 30, borderRadius: 999 }} />
            </View>
            <View style={s.valueBreakdown}>
              <View style={s.valueItem}>
                <SkeletonBlock style={{ width: 36, height: 36, borderRadius: 10 }} />
                <View style={{ flex: 1, gap: 6 }}>
                  <SkeletonBlock style={{ width: "60%", height: 13 }} />
                  <SkeletonBlock style={{ width: "80%", height: 11 }} />
                </View>
              </View>
              <View style={s.valueItem}>
                <SkeletonBlock style={{ width: 36, height: 36, borderRadius: 10 }} />
                <View style={{ flex: 1, gap: 6 }}>
                  <SkeletonBlock style={{ width: "60%", height: 13 }} />
                  <SkeletonBlock style={{ width: "80%", height: 11 }} />
                </View>
              </View>
            </View>
          </View>
        ) : (
          showValueBanner && (
          <Reanimated.View entering={swapEntering}>
          <LinearGradient
            colors={["#ECFDF5", "#EFF6FF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[s.valueBanner, { borderColor: "#BBF7D0" }]}
          >
            <View style={s.valueHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.valueLabel}>Value delivered this month</Text>
                <View style={s.valueAmountRow}>
                  <Text style={s.valueAmount}>{fmtMoney(totalValue)}</Text>
                  {monthlyPrice > 0 && (
                    <Text style={s.valueVs}>vs {fmtMoney(monthlyPrice)} paid</Text>
                  )}
                </View>
              </View>
              {roiMultiple !== null && (
                <View style={s.roiPill}>
                  <TrendingUpIcon color="#fff" />
                  <Text style={s.roiPillText}>{roiMultiple.toFixed(1)}&times; return</Text>
                </View>
              )}
            </View>

            <View style={s.valueBreakdown}>
              <View style={s.valueItem}>
                <View style={[s.valueIconWrap, { backgroundColor: "#FFEDD5" }]}>
                  <ClockIcon color="#EA580C" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.valueItemTitle}>{fmtMoney(dollarsSaved)} in staff time</Text>
                  <Text style={s.valueItemSubtitle}>
                    ~{fmt(hoursSaved)} hrs saved on {fmt(summary!.total_sessions)} conversations
                  </Text>
                </View>
              </View>
              <View style={s.valueItem}>
                <View style={[s.valueIconWrap, { backgroundColor: "#DCFCE7" }]}>
                  <DollarIcon color="#16A34A" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.valueItemTitle}>{fmtMoney(leadValue)} in lead value</Text>
                  <Text style={s.valueItemSubtitle}>
                    {fmt(totalLeads)} leads captured &times; ~${LEAD_VALUE_USD}/lead
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
          </Reanimated.View>
          )
        )}

        {/* ── Stats grid ── */}
        <View style={s.statsGrid}>
          {showSkeleton
            ? Array.from({ length: 4 }).map((_, i) => (
                <View
                  key={i}
                  style={[s.statCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                >
                  <SkeletonBlock style={{ width: 36, height: 36, borderRadius: 10, marginBottom: 10 }} />
                  <SkeletonBlock style={{ width: 60, height: 22, marginBottom: 6 }} />
                  <SkeletonBlock style={{ width: 90, height: 12 }} />
                </View>
              ))
            : stats.map((stat, i) => (
                <Reanimated.View
                  key={stat.title}
                  entering={itemEntering(i)}
                  style={[s.statCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                >
                  <View style={[s.statIconWrap, { backgroundColor: stat.tint }]}>
                    <stat.Icon color={stat.iconColor} />
                  </View>
                  <Text style={[s.statValue, { color: colors.text }]}>{stat.value}</Text>
                  <Text style={[s.statTitle, { color: colors.text }]}>{stat.title}</Text>
                  <Text style={[s.statSubtitle, { color: colors.textMuted }]}>{stat.subtitle}</Text>
                </Reanimated.View>
              ))}
        </View>

        {/* ── Chart card ── */}
        <Reanimated.View
          entering={sectionEntering(2)}
          style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
        >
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
            <PressableScale scaleTo={0.96} onPress={() => setSelectedPeriod("year")} style={s.periodOption}>
              <View
                style={[
                  s.radio,
                  { borderColor: colors.border },
                  selectedPeriod === "year" && { borderColor: colors.primary, borderWidth: 5 },
                ]}
              />
              <Text style={[s.periodText, { color: colors.textMuted }]}>This year</Text>
            </PressableScale>
            <PressableScale scaleTo={0.96} onPress={() => setSelectedPeriod("last-year")} style={s.periodOption}>
              <View
                style={[
                  s.radio,
                  { borderColor: colors.border },
                  selectedPeriod === "last-year" && { borderColor: colors.primary, borderWidth: 5 },
                ]}
              />
              <Text style={[s.periodText, { color: colors.textMuted }]}>Last year</Text>
            </PressableScale>
          </View>

          {showSkeleton ? (
            <ChartSkeleton height={160} />
          ) : (
            <AnalyticsLineChart animKey={chartAnimKey} data={chartData} color={colors.secondary} />
          )}
        </Reanimated.View>

        {/* ── What People Are Asking About ── */}
        {showSkeleton ? (
          <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <SkeletonBlock style={{ width: 200, height: 16, marginBottom: 14 }} />
            {Array.from({ length: 3 }).map((_, i) => (
              <View key={i} style={s.barRow}>
                <SkeletonBlock style={{ width: 100, height: 12 }} />
                <SkeletonBlock style={{ flex: 1, height: 18, borderRadius: 6 }} />
                <SkeletonBlock style={{ width: 24, height: 12 }} />
              </View>
            ))}
          </View>
        ) : (
          leadCategories.length > 0 && (
          <Reanimated.View
            entering={swapEntering}
            style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
          >
            <Text style={[s.sectionTitle, { color: colors.text }]}>What People Are Asking About</Text>
            {leadCategories.map((cat) => {
              const maxCount = leadCategories[0]?.count || 1;
              const widthPct = Math.max(8, Math.round((cat.count / maxCount) * 100));
              return (
                <View key={cat.category} style={s.barRow}>
                  <Text style={[s.barLabel, { color: colors.text }]} numberOfLines={1}>
                    {cat.category}
                  </Text>
                  <View style={[s.barTrack, { backgroundColor: colors.surface }]}>
                    <View style={[s.barFill, { width: `${widthPct}%`, backgroundColor: colors.secondary }]} />
                  </View>
                  <Text style={[s.barCount, { color: colors.text }]}>{cat.count}</Text>
                </View>
              );
            })}
          </Reanimated.View>
          )
        )}

        {/* ── Recent Activity ── */}
        <Reanimated.View
          entering={sectionEntering(3)}
          style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
        >
          <Text style={[s.sectionTitle, { color: colors.text }]}>Recent Activity</Text>
          {showSkeleton ? (
            Array.from({ length: 3 }).map((_, i) => (
              <View key={i} style={s.listRow}>
                <SkeletonBlock style={{ width: 40, height: 40, borderRadius: 12 }} />
                <View style={{ flex: 1, gap: 6 }}>
                  <SkeletonBlock style={{ width: "80%", height: 13 }} />
                  <SkeletonBlock style={{ width: "40%", height: 11 }} />
                </View>
              </View>
            ))
          ) : recentActivity.length === 0 ? (
            <Text style={[s.emptyText, { color: colors.textMuted }]}>
              No activity yet — it'll show up here once visitors start chatting.
            </Text>
          ) : (
            recentActivity.map((n, i) => (
              <Reanimated.View key={n.id} entering={itemEntering(i)} style={s.listRow}>
                <View style={[s.listIconWrap, { backgroundColor: colors.surface }]}>
                  <n.Icon color={colors.textMuted} />
                </View>
                <View style={s.listTextWrap}>
                  <Text style={[s.listTitle, { color: colors.text }]} numberOfLines={1}>
                    {n.title}
                  </Text>
                  <Text style={[s.listSubtitle, { color: colors.textMuted }]}>{n.time}</Text>
                </View>
              </Reanimated.View>
            ))
          )}
        </Reanimated.View>

        {/* ── Bot Performance ── */}
        <Reanimated.View
          entering={sectionEntering(4)}
          style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
        >
          <Text style={[s.sectionTitle, { color: colors.text }]}>Bot Performance</Text>
          {showSkeleton ? (
            Array.from({ length: 4 }).map((_, i) => (
              <View key={i} style={s.listRow}>
                <SkeletonBlock style={{ width: 40, height: 40, borderRadius: 12 }} />
                <SkeletonBlock style={{ width: "50%", height: 13 }} />
              </View>
            ))
          ) : (
            botPerformance.map((u, i) => (
              <Reanimated.View key={u.id} entering={itemEntering(i)} style={s.listRow}>
                <View style={s.badgeWrap}>
                  <View style={[s.metricBadge, { backgroundColor: colors.surface }]}>
                    <Text style={[s.badgeText, { color: colors.text }]}>{u.initials}</Text>
                  </View>
                  <View
                    style={[
                      s.statusDot,
                      { backgroundColor: u.active ? colors.success : colors.textMuted, borderColor: colors.surfaceElevated },
                    ]}
                  />
                </View>
                <Text style={[s.listTitle, { color: colors.text }]}>{u.name}</Text>
              </Reanimated.View>
            ))
          )}
        </Reanimated.View>
      </ScrollView>

      {/* ── Notifications modal ── */}
      <AnimatedModal visible={notifOpen} placement="bottom" onClose={() => setNotifOpen(false)}>
        <View style={[s.modalSheet, { backgroundColor: colors.surfaceElevated }]}>
          <View style={s.modalHeader}>
            <Text style={[s.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Notifications</Text>
            <Pressable onPress={() => setNotifOpen(false)}>
              <Text style={{ color: colors.textMuted, fontSize: 13 }}>Close</Text>
            </Pressable>
          </View>
          <ScrollView style={{ maxHeight: 420 }}>
            {notifLoading ? (
              <Text style={[s.emptyText, { color: colors.textMuted }]}>Loading…</Text>
            ) : notifList.length === 0 ? (
              <Text style={[s.emptyText, { color: colors.textMuted }]}>No notifications yet</Text>
            ) : (
              notifList.map((notification, i) => (
                <Reanimated.View key={notification.id} entering={itemEntering(i)} style={s.notifRow}>
                  <View style={s.notifTitleRow}>
                    <Text style={[s.listTitle, { color: colors.text }]}>{notification.title}</Text>
                    {!notification.is_read && <View style={[s.dot, { backgroundColor: colors.primary }]} />}
                  </View>
                  <Text style={[s.listSubtitle, { color: colors.textMuted }]}>{notification.message}</Text>
                  <Text style={[s.notifTime, { color: colors.textMuted }]}>
                    {now !== null ? timeAgo(notification.created_at, now) : ""}
                  </Text>
                </Reanimated.View>
              ))
            )}
          </ScrollView>
        </View>
      </AnimatedModal>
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
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: "#EF4444",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  badgeCount: { fontSize: 10, fontWeight: "800", color: "#fff" },

  // Value delivered banner
  valueBanner: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  valueHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },
  valueLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: "#6B7280",
    marginBottom: 4,
  },
  valueAmountRow: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 8 },
  valueAmount: { fontSize: 26, fontWeight: "900", color: "#111827" },
  valueVs: { fontSize: 12, color: "#6B7280" },
  roiPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#16A34A",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  roiPillText: { fontSize: 13, fontWeight: "700", color: "#fff" },
  valueBreakdown: { gap: 10 },
  valueItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 12,
    padding: 10,
  },
  valueIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  valueItemTitle: { fontSize: 13, fontWeight: "700", color: "#111827" },
  valueItemSubtitle: { fontSize: 11, color: "#6B7280", marginTop: 2 },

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

  // Lead category bars
  barRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  barLabel: { width: 100, fontSize: 12 },
  barTrack: { flex: 1, height: 18, borderRadius: 6, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 6 },
  barCount: { width: 24, fontSize: 12, fontWeight: "700", textAlign: "right" },

  // Lists (activity / bot performance / notifications modal)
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
  emptyText: { fontSize: 12, textAlign: "center", paddingVertical: 12 },

  // Bot performance badges
  badgeWrap: { width: 40, height: 40 },
  metricBadge: {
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

  // Notifications modal
  modalSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 32 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  notifRow: { paddingVertical: 10, borderBottomWidth: 0 },
  notifTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  notifTime: { fontSize: 10, marginTop: 4 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
});
