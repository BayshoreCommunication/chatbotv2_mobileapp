import { useAuth } from "@/store/AuthContext";
import { useTheme } from "@/theme";
import { getLeads, deleteLead, setLeadContacted } from "@/lib/leads";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LeadDetailsView } from "./LeadDetailsView";
import { SkeletonBlock } from "@/components/Skeleton";
import Animated, { FadeIn } from "react-native-reanimated";
import { itemEntering, listLayout, PressableScale, rowExiting } from "@/components/motion";
import { LeadNotificationsView } from "@/components/userSettings/LeadNotificationsView";
import { XIcon } from "@/components/userSettings/icons";
import {
  EnvelopeIcon,
  FileIcon,
  PhoneIcon,
  RefreshIcon,
  TrashIcon,
  UserIcon,
} from "./icons";
import { Lead } from "./types";

function getInitials(name: string | null): string {
  if (!name?.trim()) return "?";
  const words = name.trim().split(/\s+/).slice(0, 2);
  const first = words[0]?.[0] ?? "";
  const second = words[1]?.[0] ?? "";
  return (first + second || first).toUpperCase();
}

function formatDate(value: string): string {
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function LeadsView() {
  const { colors } = useTheme();
  const { accessToken } = useAuth();
  const { leadId: deepLinkLeadId } = useLocalSearchParams<{ leadId?: string }>();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  // "Lead Emails" — who gets an email for every new lead (same as User Settings).
  const [leadEmailsOpen, setLeadEmailsOpen] = useState(false);

  // Opened via a tapped push notification (?leadId=...) — jump straight to
  // that lead once the list has loaded.
  useEffect(() => {
    if (deepLinkLeadId && leads.some((l) => l.id === deepLinkLeadId)) {
      setSelectedLeadId(deepLinkLeadId);
    }
  }, [deepLinkLeadId, leads]);

  const fetchLeads = useCallback(async () => {
    if (!accessToken) return;
    const res = await getLeads(accessToken);
    if (res.ok) {
      setLeads(res.data);
    } else {
      Alert.alert("Failed to load leads", res.message);
    }
  }, [accessToken]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchLeads();
      setLoading(false);
    })();
  }, [fetchLeads]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchLeads();
    setRefreshing(false);
  };

  const handleDelete = (id: string, after?: () => void) => {
    Alert.alert("Delete lead", "Are you sure you want to delete this lead?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const prev = leads;
          setLeads((cur) => cur.filter((lead) => lead.id !== id));
          after?.();
          if (!accessToken) return;
          const res = await deleteLead(accessToken, id);
          if (!res.ok) {
            setLeads(prev);
            Alert.alert("Failed to delete lead", res.message);
          }
        },
      },
    ]);
  };

  const handleToggleContacted = async (lead: Lead, next: boolean) => {
    if (!accessToken || next === lead.is_contacted) return;
    setLeads((cur) =>
      cur.map((l) => (l.id === lead.id ? { ...l, is_contacted: next } : l)),
    );
    const res = await setLeadContacted(accessToken, lead.id, next);
    if (!res.ok) {
      setLeads((cur) =>
        cur.map((l) => (l.id === lead.id ? { ...l, is_contacted: !next } : l)),
      );
      Alert.alert("Failed to update lead", res.message);
    }
  };

  const totalLeads = leads.length;
  const withEmail = leads.filter((lead) => !!lead.email).length;
  const withPhone = leads.filter((lead) => !!lead.phone).length;
  const withName = leads.filter((lead) => !!lead.name).length;

  const stats = [
    {
      title: "Total Leads",
      value: totalLeads,
      subtitle: "All captured visitors",
      Icon: UserIcon,
      tint: colors.primaryLight,
      iconColor: colors.primary,
    },
    {
      title: "With Email",
      value: withEmail,
      subtitle: "Email addresses collected",
      Icon: EnvelopeIcon,
      tint: "#DCFCE7",
      iconColor: "#16A34A",
    },
    {
      title: "With Phone",
      value: withPhone,
      subtitle: "Phone numbers collected",
      Icon: PhoneIcon,
      tint: "#F3E8FF",
      iconColor: "#9333EA",
    },
    {
      title: "With Name",
      value: withName,
      subtitle: "Names collected",
      Icon: FileIcon,
      tint: "#FFEDD5",
      iconColor: "#EA580C",
    },
  ];

  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) ?? null;

  if (selectedLead) {
    return (
      <LeadDetailsView
        lead={selectedLead}
        onBack={() => setSelectedLeadId(null)}
        onDelete={() =>
          handleDelete(selectedLead.id, () => setSelectedLeadId(null))
        }
        onToggleContacted={(next) => handleToggleContacted(selectedLead, next)}
      />
    );
  }

  if (loading) {
    return (
      <View style={s.scroll}>
        <View style={s.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[s.headerTitle, { color: colors.text }]}>Leads</Text>
            <Text style={[s.headerSubtitle, { color: colors.textMuted }]}>
              Visitor contacts captured by your chatbot
            </Text>
          </View>
        </View>
        <View style={s.statsGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <View
              key={i}
              style={[s.statCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
            >
              <SkeletonBlock style={{ width: 36, height: 36, borderRadius: 10, marginBottom: 10 }} />
              <SkeletonBlock style={{ width: 40, height: 22, marginBottom: 6 }} />
              <SkeletonBlock style={{ width: 80, height: 12 }} />
            </View>
          ))}
        </View>
        {Array.from({ length: 4 }).map((_, i) => (
          <View
            key={i}
            style={[s.leadCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
          >
            <SkeletonBlock style={{ width: 42, height: 42, borderRadius: 21 }} />
            <View style={{ flex: 1, gap: 6 }}>
              <SkeletonBlock style={{ width: "50%", height: 14 }} />
              <SkeletonBlock style={{ width: "70%", height: 12 }} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  return (
    <Animated.FlatList
      data={leads}
      entering={FadeIn.duration(220)}
      itemLayoutAnimation={listLayout}
      keyExtractor={(item) => item.id}
      contentContainerStyle={s.scroll}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
        />
      }
      ListHeaderComponent={
        <>
          <View style={s.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={[s.headerTitle, { color: colors.text }]}>Leads</Text>
              <Text style={[s.headerSubtitle, { color: colors.textMuted }]}>
                Visitor contacts captured by your chatbot
              </Text>
            </View>
            <PressableScale
              onPress={() => setLeadEmailsOpen(true)}
              scaleTo={0.88}
              style={[s.iconBtn, { backgroundColor: colors.surface }]}
              hitSlop={8}
              accessibilityLabel="Lead emails"
            >
              <EnvelopeIcon color={colors.textMuted} />
            </PressableScale>
            <PressableScale
              onPress={handleRefresh}
              scaleTo={0.88}
              style={[s.iconBtn, { backgroundColor: colors.surface }]}
              hitSlop={8}
              accessibilityLabel="Refresh leads"
            >
              <RefreshIcon color={colors.textMuted} />
            </PressableScale>
            <Modal
              visible={leadEmailsOpen}
              animationType="slide"
              presentationStyle="pageSheet"
              onRequestClose={() => setLeadEmailsOpen(false)}
            >
              <View style={[s.sheet, { backgroundColor: colors.background }]}>
                <View style={s.sheetHeader}>
                  <Text style={[s.headerTitle, { color: colors.text }]}>Lead Emails</Text>
                  <Pressable onPress={() => setLeadEmailsOpen(false)} hitSlop={10} accessibilityLabel="Close">
                    <XIcon color={colors.textMuted} size={22} />
                  </Pressable>
                </View>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
                  <LeadNotificationsView />
                </ScrollView>
              </View>
            </Modal>
         
          </View>

          <View style={s.statsGrid}>
            {stats.map((stat, i) => (
              <Animated.View
                key={stat.title}
                entering={itemEntering(i)}
                style={[
                  s.statCard,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[s.statIconWrap, { backgroundColor: stat.tint }]}>
                  <stat.Icon color={stat.iconColor} />
                </View>
                <Text style={[s.statValue, { color: colors.text }]}>
                  {stat.value}
                </Text>
                <Text style={[s.statTitle, { color: colors.text }]}>
                  {stat.title}
                </Text>
                <Text style={[s.statSubtitle, { color: colors.textMuted }]}>
                  {stat.subtitle}
                </Text>
              </Animated.View>
            ))}
          </View>

          <Text style={[s.sectionTitle, { color: colors.text }]}>
            All Leads
          </Text>
        </>
      }
      renderItem={({ item, index }) => (
        <Animated.View entering={itemEntering(index + 4)} exiting={rowExiting}>
        <PressableScale
          onPress={() => setSelectedLeadId(item.id)}
          scaleTo={0.98}
          style={[
            s.leadCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={s.avatarWrap}>
            <View style={[s.avatar, { backgroundColor: colors.primaryLight }]}>
              <Text style={[s.avatarText, { color: colors.primary }]}>
                {getInitials(item.name)}
              </Text>
            </View>
            {item.is_contacted && (
              <View style={[s.contactedDot, { backgroundColor: colors.success, borderColor: colors.surfaceElevated }]} />
            )}
          </View>
          <View style={s.leadBody}>
            <Text
              style={[s.leadName, { color: colors.text }]}
              numberOfLines={1}
            >
              {item.name || "Unnamed visitor"}
            </Text>
            <Text
              style={[s.leadMeta, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              {item.email || "No email"}
            </Text>
            <View style={s.leadFooter}>
              <Text
                style={[
                  s.leadPhone,
                  { color: item.phone ? colors.textMuted : colors.warning },
                ]}
                numberOfLines={1}
              >
                {item.phone || "No phone"}
              </Text>
              {item.appointment_time && (
                <View style={[s.apptPill, { backgroundColor: colors.primaryLight }]}>
                  <Text style={[s.apptPillText, { color: colors.primary }]}>Appointment</Text>
                </View>
              )}
              <Text style={[s.leadDate, { color: colors.textMuted }]}>
                {formatDate(item.created_at)}
              </Text>
            </View>
          </View>
          <PressableScale
            onPress={() => handleDelete(item.id)}
            scaleTo={0.85}
            style={s.deleteBtn}
            hitSlop={8}
            accessibilityLabel="Delete lead"
          >
            <TrashIcon color={colors.danger} />
          </PressableScale>
        </PressableScale>
        </Animated.View>
      )}
      ListEmptyComponent={
        <View style={s.empty}>
          <View style={[s.emptyIconWrap, { backgroundColor: colors.surface }]}>
            <UserIcon color={colors.textMuted} size={28} />
          </View>
          <Text style={[s.emptyTitle, { color: colors.text }]}>
            No leads captured yet
          </Text>
          <Text style={[s.emptyText, { color: colors.textMuted }]}>
            Once your chatbot starts capturing visitor information, they will
            appear here.
          </Text>
        </View>
      }
    />
  );
}

const s = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 100 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  headerTitle: { fontSize: 20, fontWeight: "800" },
  headerSubtitle: { fontSize: 12, marginTop: 2 },
  sheet: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 8,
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

  sectionTitle: { fontSize: 16, fontWeight: "800", marginBottom: 10 },

  leadCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  avatarWrap: { position: "relative" },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 14, fontWeight: "800" },
  contactedDot: {
    position: "absolute",
    bottom: -1,
    right: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  leadBody: { flex: 1 },
  leadName: { fontSize: 14, fontWeight: "700", marginBottom: 3 },
  leadMeta: { fontSize: 12, marginBottom: 4 },
  leadFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  leadPhone: { fontSize: 11, flex: 1 },
  apptPill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  apptPillText: { fontSize: 10, fontWeight: "700" },
  leadDate: { fontSize: 11 },
  deleteBtn: { padding: 6 },

  empty: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 15, fontWeight: "700" },
  emptyText: { fontSize: 12, textAlign: "center" },
});
