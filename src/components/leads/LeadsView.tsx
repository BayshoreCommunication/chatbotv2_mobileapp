import { useTheme } from "@/theme";
import { useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LeadDetailsView } from "./LeadDetailsView";
import { DEMO_LEADS } from "./demoData";
import {
  DownloadIcon,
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
  const [leads, setLeads] = useState<Lead[]>(DEMO_LEADS);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  };

  const handleDelete = (id: string, after?: () => void) => {
    Alert.alert("Delete lead", "Are you sure you want to delete this lead?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          setLeads((prev) => prev.filter((lead) => lead.id !== id));
          after?.();
        },
      },
    ]);
  };

  const handleDownload = () => {
    if (leads.length === 0) {
      Alert.alert("Nothing to export", "There are no leads to download yet.");
      return;
    }
    Alert.alert(
      "Export started",
      `Preparing a CSV for ${leads.length} lead${leads.length === 1 ? "" : "s"}…`,
    );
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
      />
    );
  }

  return (
    <FlatList
      data={leads}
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
            <Pressable
              onPress={handleRefresh}
              style={[s.iconBtn, { backgroundColor: colors.surface }]}
              hitSlop={8}
            >
              <RefreshIcon color={colors.textMuted} />
            </Pressable>
         
          </View>

          <View style={s.statsGrid}>
            {stats.map((stat) => (
              <View
                key={stat.title}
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
              </View>
            ))}
          </View>

          <Text style={[s.sectionTitle, { color: colors.text }]}>
            All Leads
          </Text>
        </>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => setSelectedLeadId(item.id)}
          style={[
            s.leadCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[s.avatar, { backgroundColor: colors.primaryLight }]}>
            <Text style={[s.avatarText, { color: colors.primary }]}>
              {getInitials(item.name)}
            </Text>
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
              <Text style={[s.leadDate, { color: colors.textMuted }]}>
                {formatDate(item.created_at)}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => handleDelete(item.id)}
            style={s.deleteBtn}
            hitSlop={8}
          >
            <TrashIcon color={colors.danger} />
          </Pressable>
        </Pressable>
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
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 14, fontWeight: "800" },
  leadBody: { flex: 1 },
  leadName: { fontSize: 14, fontWeight: "700", marginBottom: 3 },
  leadMeta: { fontSize: 12, marginBottom: 4 },
  leadFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leadPhone: { fontSize: 11, flex: 1, marginRight: 8 },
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
