import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useTheme } from "@/theme";
import { SkeletonBlock } from "@/components/Skeleton";
import Reanimated from "react-native-reanimated";
import { itemEntering, listLayout, PressableScale, rowExiting } from "@/components/motion";
import { RefreshIcon, SearchIcon } from "./icons";
import { ChatSession } from "./types";

function getTitle(session: ChatSession): string {
  if (session.lead_captured && session.lead_name?.trim()) return session.lead_name.trim();
  return session.session_id;
}

function getInitials(value: string): string {
  const words = value.trim().split(/\s+/).slice(0, 2);
  const first = words[0]?.[0] ?? "";
  const second = words[1]?.[0] ?? "";
  return (first + second || first || "S").toUpperCase();
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function ChatSessionList({
  sessions,
  selectedSessionId,
  onSelect,
  onRefresh,
  loading = false,
}: {
  sessions: ChatSession[];
  selectedSessionId: string | null;
  onSelect: (sessionId: string) => void;
  onRefresh?: () => Promise<void> | void;
  loading?: boolean;
}) {
  const { colors } = useTheme();
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [refreshing, setRefreshing] = useState(false);
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!refreshing) return;
    spin.setValue(0);
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 700, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [refreshing, spin]);

  const handleRefresh = async () => {
    if (refreshing || !onRefresh) return;
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  };

  const spinDeg = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  const filtered = useMemo(() => {
    return sessions
      .filter((session) => getTitle(session).toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a, b) => {
        const aTime = new Date(a.updated_at).getTime();
        const bTime = new Date(b.updated_at).getTime();
        return sortBy === "newest" ? bTime - aTime : aTime - bTime;
      });
  }, [sessions, query, sortBy]);

  return (
    <View style={{ flex: 1 }}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={[s.title, { color: colors.text }]}>Messages</Text>
            <Text style={[s.headerSubtitle, { color: colors.textMuted }]}>
              Conversations between your chatbot and visitors
            </Text>
          </View>
          <PressableScale
            onPress={handleRefresh}
            disabled={!onRefresh || refreshing}
            scaleTo={0.88}
            style={[s.iconBtn, { backgroundColor: colors.surface }]}
            hitSlop={8}
            accessibilityLabel="Refresh conversations"
          >
            <Animated.View style={{ transform: [{ rotate: spinDeg }] }}>
              <RefreshIcon color={colors.textMuted} />
            </Animated.View>
          </PressableScale>
        </View>

        <View style={[s.searchWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SearchIcon color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search"
            placeholderTextColor={colors.textMuted}
            style={[s.searchInput, { color: colors.text }]}
          />
        </View>

        <View style={s.sortRow}>
          <Text style={[s.sortLabel, { color: colors.textMuted }]}>Sort by</Text>
          <PressableScale scaleTo={0.92} hitSlop={8} onPress={() => setSortBy((prev) => (prev === "newest" ? "oldest" : "newest"))}>
            <Text style={[s.sortValue, { color: colors.text }]}>
              {sortBy === "newest" ? "Newest" : "Oldest"}
            </Text>
          </PressableScale>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.list}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
          ) : undefined
        }
      >
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={[s.row, { borderBottomColor: colors.border }]}>
              <SkeletonBlock style={{ width: 42, height: 42, borderRadius: 21 }} />
              <View style={[s.rowBody, { gap: 6 }]}>
                <SkeletonBlock style={{ width: "55%", height: 14 }} />
                <SkeletonBlock style={{ width: "80%", height: 12 }} />
              </View>
            </View>
          ))
        ) : (
          <>
            {filtered.map((session, i) => {
              const title = getTitle(session);
              const lastMessage = session.messages.at(-1)?.content ?? "";
              const selected = session.session_id === selectedSessionId;
              return (
                <Reanimated.View
                  key={session.session_id}
                  entering={itemEntering(i)}
                  exiting={rowExiting}
                  layout={listLayout}
                >
                <PressableScale
                  onPress={() => onSelect(session.session_id)}
                  scaleTo={0.98}
                  style={[
                    s.row,
                    { borderBottomColor: colors.border },
                    selected && { backgroundColor: colors.surface },
                  ]}
                >
                  <View style={[s.avatar, { backgroundColor: colors.primaryLight }]}>
                    <Text style={[s.avatarText, { color: colors.primary }]}>{getInitials(title)}</Text>
                  </View>
                  <View style={s.rowBody}>
                    <Text style={[s.rowTitle, { color: colors.text }]} numberOfLines={1}>
                      {title}
                    </Text>
                    <View style={s.rowSubRow}>
                      <Text style={[s.rowSubtitle, { color: colors.textMuted }]} numberOfLines={1}>
                        {lastMessage}
                      </Text>
                      <Text style={[s.rowTime, { color: colors.textMuted }]}>{timeAgo(session.updated_at)}</Text>
                    </View>
                  </View>
                </PressableScale>
                </Reanimated.View>
              );
            })}

            {filtered.length === 0 && (
              <Reanimated.View entering={itemEntering(0)} style={s.empty}>
                <SearchIcon color={colors.textMuted} size={28} />
                <Text style={[s.emptyText, { color: colors.textMuted }]}>
                  {sessions.length === 0 ? "No conversations yet" : "No results found"}
                </Text>
              </Reanimated.View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  title: { fontSize: 20, fontWeight: "800" },
  headerSubtitle: { fontSize: 12, marginTop: 2 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 10,
  },
  searchInput: { letterSpacing: 0, flex: 1, fontSize: 14, height: "100%" },

  sortRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sortLabel: { fontSize: 13 },
  sortValue: { fontSize: 13, fontWeight: "700" },

  list: { paddingBottom: 24 },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 14, fontWeight: "800" },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 14, fontWeight: "700", marginBottom: 4 },
  rowSubRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  rowSubtitle: { flex: 1, fontSize: 12 },
  rowTime: { fontSize: 11 },

  empty: { alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 60 },
  emptyText: { fontSize: 13 },
});
