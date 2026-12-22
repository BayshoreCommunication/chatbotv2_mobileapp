import { useTheme } from "@/theme";
import { ReactNode, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  EnvelopeIcon,
  FileIcon,
  PhoneIcon,
  RefreshIcon,
} from "./icons";
import { Lead } from "./types";
import Animated, { FadeInRight } from "react-native-reanimated";
import { AnimatedModal, PressableScale, sectionEntering } from "@/components/motion";

const CONTACTED_OPTIONS: { value: boolean; label: string }[] = [
  { value: false, label: "Not contacted" },
  { value: true, label: "Contacted" },
];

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

function formatAppointment(iso: string | null): { label: string; isPast: boolean } | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return {
    label: date.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
    isPast: date.getTime() < Date.now(),
  };
}

export function LeadDetailsView({
  lead,
  onBack,
  onDelete,
  onToggleContacted,
}: {
  lead: Lead;
  onBack: () => void;
  onDelete: () => void;
  onToggleContacted: (next: boolean) => Promise<void>;
}) {
  const { colors } = useTheme();
  const title = lead.name?.trim() || "Unnamed visitor";
  const [togglingContacted, setTogglingContacted] = useState(false);
  const [contactedMenuOpen, setContactedMenuOpen] = useState(false);
  const appt = formatAppointment(lead.appointment_time);

  const handleToggleContacted = async (next: boolean) => {
    setContactedMenuOpen(false);
    if (next === lead.is_contacted || togglingContacted) return;
    setTogglingContacted(true);
    await onToggleContacted(next);
    setTogglingContacted(false);
  };

  const handleCall = () => {
    if (lead.phone) Linking.openURL(`tel:${lead.phone}`);
  };

  const handleEmail = () => {
    if (lead.email) Linking.openURL(`mailto:${lead.email}`);
  };

  return (
    <Animated.View entering={FadeInRight.duration(260)} style={{ flex: 1 }}>
      {/* Header */}
      <View style={[s.header, { borderBottomColor: colors.border }]}>
        <PressableScale onPress={onBack} scaleTo={0.88} style={s.iconBtn} hitSlop={8} accessibilityLabel="Back">
          <ChevronLeftIcon color={colors.text} />
        </PressableScale>
        <Text style={[s.headerTitle, { color: colors.text }]} numberOfLines={1}>
          Lead Details
        </Text>
        <PressableScale
          scaleTo={0.88}
          style={[s.iconBtn, { backgroundColor: colors.surface }]}
          hitSlop={8}
        >
          <RefreshIcon color={colors.textMuted} />
        </PressableScale>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile */}
        <Animated.View entering={sectionEntering(0)} style={s.profile}>
          <View style={[s.avatar, { backgroundColor: colors.primaryLight }]}>
            <Text style={[s.avatarText, { color: colors.primary }]}>
              {getInitials(lead.name)}
            </Text>
          </View>
          <Text style={[s.name, { color: colors.text }]}>{title}</Text>
          <Text style={[s.sessionId, { color: colors.textMuted }]}>
            {lead.session_id}
          </Text>
        </Animated.View>

        {/* Contact actions */}
        <Animated.View entering={sectionEntering(1)} style={s.actionsRow}>
          <PressableScale
            scaleTo={0.96}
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
          </PressableScale>
          <PressableScale
            scaleTo={0.96}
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
          </PressableScale>
        </Animated.View>

        {/* Contact info card */}
        <Animated.View
          entering={sectionEntering(2)}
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
        </Animated.View>

        {/* Status card — contacted toggle + appointment */}
        <Animated.View
          entering={sectionEntering(3)}
          style={[
            s.card,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[s.cardTitle, { color: colors.text }]}>Status</Text>

          <View style={[s.statusRow, { borderBottomColor: colors.border }]}>
            <Text style={[s.detailLabel, { color: colors.textMuted }]}>
              Contacted
            </Text>
            <PressableScale
              scaleTo={0.96}
              onPress={() => setContactedMenuOpen(true)}
              disabled={togglingContacted}
              style={[
                s.dropdownField,
                {
                  backgroundColor: lead.is_contacted ? colors.success + "1f" : colors.surface,
                  borderColor: lead.is_contacted ? colors.success + "55" : colors.border,
                },
              ]}
            >
              {togglingContacted ? (
                <ActivityIndicator size="small" color={colors.textMuted} />
              ) : (
                <>
                  <Text
                    style={[
                      s.dropdownFieldText,
                      { color: lead.is_contacted ? colors.success : colors.text },
                    ]}
                  >
                    {lead.is_contacted ? "Contacted" : "Not contacted"}
                  </Text>
                  <ChevronDownIcon color={lead.is_contacted ? colors.success : colors.textMuted} />
                </>
              )}
            </PressableScale>
          </View>

          <AnimatedModal visible={contactedMenuOpen} onClose={() => setContactedMenuOpen(false)}>
            <View
              style={[s.menuSheet, { backgroundColor: colors.surfaceElevated }]}
            >
              <Text style={[s.menuTitle, { color: colors.textMuted }]}>
                Contacted status
              </Text>
              {CONTACTED_OPTIONS.map((opt) => {
                const selected = opt.value === lead.is_contacted;
                return (
                  <PressableScale
                    key={String(opt.value)}
                    scaleTo={0.98}
                    onPress={() => handleToggleContacted(opt.value)}
                    style={[
                      s.menuOption,
                      selected && { backgroundColor: colors.surface },
                    ]}
                  >
                    <Text
                      style={[
                        s.menuOptionText,
                        { color: selected ? colors.text : colors.textMuted },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {selected && <CheckIcon color={colors.primary} />}
                  </PressableScale>
                );
              })}
            </View>
          </AnimatedModal>

          <View style={s.statusRowLast}>
            <View style={s.detailIcon}>
              <CalendarIcon color={colors.textMuted} />
            </View>
            <Text style={[s.detailLabel, { color: colors.textMuted }]}>
              Appointment
            </Text>
            {appt ? (
              <View
                style={[
                  s.apptBadge,
                  { backgroundColor: appt.isPast ? colors.success + "1f" : colors.primaryLight },
                ]}
              >
                <Text
                  style={[
                    s.apptBadgeText,
                    { color: appt.isPast ? colors.success : colors.primary },
                  ]}
                >
                  {appt.isPast ? "Confirmed · " : ""}
                  {appt.label}
                </Text>
              </View>
            ) : (
              <Text style={[s.detailValue, { color: colors.text }]}>
                No appointment scheduled
              </Text>
            )}
          </View>
        </Animated.View>

        {/* Message card */}
        <Animated.View
          entering={sectionEntering(4)}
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
        </Animated.View>
      </ScrollView>
    </Animated.View>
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

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  statusRowLast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
  },
  dropdownField: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    minWidth: 130,
    justifyContent: "center",
  },
  dropdownFieldText: { fontSize: 12.5, fontWeight: "700" },
  apptBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  apptBadgeText: { fontSize: 12, fontWeight: "700" },

  menuSheet: {
    width: "100%",
    maxWidth: 320,
    borderRadius: 16,
    padding: 10,
  },
  menuTitle: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    paddingHorizontal: 10,
    paddingTop: 6,
    paddingBottom: 10,
  },
  menuOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 10,
  },
  menuOptionText: { fontSize: 14, fontWeight: "600" },

  messageText: { fontSize: 14, lineHeight: 21 },
});
