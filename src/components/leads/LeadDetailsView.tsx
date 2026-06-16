import { useTheme } from "@/theme";
import { ReactNode } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ChevronLeftIcon, EnvelopeIcon, FileIcon, PhoneIcon, RefreshIcon } from "./icons";
import { Lead } from "./types";

function getInitials(name: string | null): string {
  if (!name?.trim()) return "?";
  const words = name.trim().split(/\s+/).slice(0, 2);
  const first = words[0]?.[0] ?? "";
  const second = words[1]?.[0] ?? "";
  return (first + second || first).toUpperCase();
}

function formatDateTime(value: string): string {
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function LeadDetailsView({
  lead,
  onBack,
  onDelete,
}: {
  lead: Lead;
  onBack: () => void;
  onDelete: () => void;
}) {
  const { colors } = useTheme();
  const title = lead.name?.trim() || "Unnamed visitor";

  const handleCall = () => {
    if (lead.phone) Linking.openURL(`tel:${lead.phone}`);
  };

  const handleEmail = () => {
    if (lead.email) Linking.openURL(`mailto:${lead.email}`);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={[s.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={onBack} style={s.iconBtn} hitSlop={8}>
          <ChevronLeftIcon color={colors.text} />
        </Pressable>
        <Text style={[s.headerTitle, { color: colors.text }]} numberOfLines={1}>
          Lead Details
        </Text>
        <Pressable
          style={[s.iconBtn, { backgroundColor: colors.surface }]}
          hitSlop={8}
        >
          <RefreshIcon color={colors.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile */}
        <View style={s.profile}>
          <View style={[s.avatar, { backgroundColor: colors.primaryLight }]}>
            <Text style={[s.avatarText, { color: colors.primary }]}>
              {getInitials(lead.name)}
            </Text>
          </View>
          <Text style={[s.name, { color: colors.text }]}>{title}</Text>
          <Text style={[s.sessionId, { color: colors.textMuted }]}>
            {lead.session_id}
          </Text>
        </View>

        {/* Contact actions */}
        <View style={s.actionsRow}>
          <Pressable
            onPress={handleCall}
            disabled={!lead.phone}
            style={[
              s.actionBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                opacity: lead.phone ? 1 : 0.4,
              },
            ]}
          >
            <PhoneIcon color={colors.primary} />
            <Text style={[s.actionText, { color: colors.text }]}>Call</Text>
          </Pressable>
          <Pressable
            onPress={handleEmail}
            disabled={!lead.email}
            style={[
              s.actionBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                opacity: lead.email ? 1 : 0.4,
              },
            ]}
          >
            <EnvelopeIcon color={colors.primary} />
            <Text style={[s.actionText, { color: colors.text }]}>Email</Text>
          </Pressable>
        </View>

        {/* Contact info card */}
        <View
          style={[
            s.card,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[s.cardTitle, { color: colors.text }]}>
            Contact Information
          </Text>
          <DetailRow
            icon={<EnvelopeIcon color={colors.textMuted} />}
            label="Email"
            value={lead.email || "Not provided"}
            colors={colors}
          />
          <DetailRow
            icon={<PhoneIcon color={colors.textMuted} />}
            label="Phone"
            value={lead.phone || "Not provided"}
            colors={colors}
          />
          <DetailRow
            icon={<FileIcon color={colors.textMuted} />}
            label="Captured"
            value={formatDateTime(lead.created_at)}
            colors={colors}
            last
          />
        </View>

        {/* Message card */}
        <View
          style={[
            s.card,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[s.cardTitle, { color: colors.text }]}>Message</Text>
          <Text style={[s.messageText, { color: colors.text }]}>
            {lead.message || "No message was left by this visitor."}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
  colors,
  last = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  colors: { border: string; text: string; textMuted: string };
  last?: boolean;
}) {
  return (
    <View
      style={[
        s.detailRow,
        !last && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View style={s.detailIcon}>{icon}</View>
      <Text style={[s.detailLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[s.detailValue, { color: colors.text }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 16, fontWeight: "800" },

  scroll: { padding: 20, paddingBottom: 100 },

  profile: { alignItems: "center", marginBottom: 20 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  avatarText: { fontSize: 22, fontWeight: "800" },
  name: { fontSize: 18, fontWeight: "800", marginBottom: 4 },
  sessionId: { fontSize: 12 },

  actionsRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
  },
  actionText: { fontSize: 13, fontWeight: "700" },

  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  cardTitle: { fontSize: 13, fontWeight: "800", marginBottom: 10 },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
  },
  detailIcon: { width: 22, alignItems: "center" },
  detailLabel: { fontSize: 13, flex: 1 },
  detailValue: {
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 1,
    maxWidth: "55%",
  },

  messageText: { fontSize: 14, lineHeight: 21 },
});
