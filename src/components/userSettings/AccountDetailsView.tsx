import { ReactNode, useState } from "react";
import { Alert, Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useTheme } from "@/theme";
import { DEMO_PROFILE } from "./demoData";
import {
  BrainIcon,
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  PencilIcon,
  RefreshIcon,
  SaveIcon,
  ShieldIcon,
  XIcon,
} from "./icons";
import { ProfileForm, UserProfile } from "./types";

function formatDate(value: string | null): string {
  if (!value) return "—";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

function prettify(value: string | null): string {
  if (!value) return "—";
  return value.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export function AccountDetailsView() {
  const { colors } = useTheme();
  const [profile, setProfile] = useState<UserProfile>(DEMO_PROFILE);
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [form, setForm] = useState<ProfileForm>({
    companyName: DEMO_PROFILE.companyName,
    companyType: DEMO_PROFILE.companyType,
    website: DEMO_PROFILE.website ?? "",
  });

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  };

  const handleEdit = () => {
    setForm({ companyName: profile.companyName, companyType: profile.companyType, website: profile.website ?? "" });
    setEditing(true);
  };

  const handleCancel = () => setEditing(false);

  const handleSave = () => {
    setProfile((prev) => ({
      ...prev,
      companyName: form.companyName.trim() || prev.companyName,
      companyType: form.companyType.trim() || prev.companyType,
      website: form.website.trim() || null,
      updatedAt: new Date().toISOString(),
    }));
    setEditing(false);
    Alert.alert("Profile updated", "Your company profile has been saved.");
  };

  const handleOpenWebsite = () => {
    if (profile.website) Linking.openURL(profile.website);
  };

  const stats = [
    {
      title: "Account Status",
      value: profile.isActive ? "Active" : "Inactive",
      subtitle: profile.isVerified ? "Identity verified" : "Verification pending",
      Icon: ShieldIcon,
      tint: profile.isActive ? "#DCFCE7" : "#FEE2E2",
      iconColor: profile.isActive ? "#16A34A" : colors.danger,
    },
    {
      title: "Subscription",
      value: profile.subscriptionType ? prettify(profile.subscriptionType) : "Free",
      subtitle: profile.hasPaidSubscription ? "Paid plan" : "No active subscription",
      Icon: CheckCircleIcon,
      tint: profile.hasPaidSubscription ? colors.primaryLight : colors.surface,
      iconColor: profile.hasPaidSubscription ? colors.primary : colors.textMuted,
    },
    {
      title: "AI Training",
      value: profile.isTrained ? `${profile.trainScore.toFixed(1)} / 100` : "Not trained",
      subtitle: `Runs ${profile.trainUpdateCount}/${profile.trainUpdateLimit} · Facts ${profile.entriesStored}`,
      Icon: BrainIcon,
      tint: "#F3E8FF",
      iconColor: "#9333EA",
    },
    {
      title: "Member Since",
      value: formatDate(profile.createdAt),
      subtitle: `Updated ${formatDate(profile.updatedAt)}`,
      Icon: CalendarIcon,
      tint: "#FFEDD5",
      iconColor: "#EA580C",
    },
  ];

  return (
    <View>
      <View style={s.statsGrid}>
        {stats.map((stat) => (
          <View key={stat.title} style={[s.statCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <View style={[s.statIconWrap, { backgroundColor: stat.tint }]}>
              <stat.Icon color={stat.iconColor} />
            </View>
            <Text style={[s.statValue, { color: colors.text }]} numberOfLines={1}>
              {stat.value}
            </Text>
            <Text style={[s.statTitle, { color: colors.text }]}>{stat.title}</Text>
            <Text style={[s.statSubtitle, { color: colors.textMuted }]}>{stat.subtitle}</Text>
          </View>
        ))}
      </View>

      <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
        <View style={s.cardHeader}>
          <View style={s.cardHeaderTitle}>
            <BuildingIcon color={colors.textMuted} />
            <Text style={[s.cardTitle, { color: colors.text }]}>Company Profile</Text>
          </View>
          <View style={s.cardHeaderActions}>
            {!editing ? (
              <>
                <Pressable
                  onPress={handleRefresh}
                  disabled={refreshing}
                  style={[s.iconBtn, { backgroundColor: colors.surface, opacity: refreshing ? 0.5 : 1 }]}
                  hitSlop={8}
                >
                  <RefreshIcon color={colors.text} size={16} />
                </Pressable>
                <Pressable onPress={handleEdit} style={[s.iconBtn, { backgroundColor: colors.surface }]} hitSlop={8}>
                  <PencilIcon color={colors.text} size={16} />
                </Pressable>
              </>
            ) : (
              <>
                <Pressable onPress={handleCancel} style={[s.iconBtn, { backgroundColor: colors.surface }]} hitSlop={8}>
                  <XIcon color={colors.text} size={16} />
                </Pressable>
                <Pressable onPress={handleSave} style={[s.iconBtn, { backgroundColor: colors.primary }]} hitSlop={8}>
                  <SaveIcon color="#fff" size={16} />
                </Pressable>
              </>
            )}
          </View>
        </View>

        <FieldRow label="Company Name" colors={colors}>
          {editing ? (
            <TextInput
              value={form.companyName}
              onChangeText={(text) => setForm((prev) => ({ ...prev, companyName: text }))}
              placeholder="Enter company name"
              placeholderTextColor={colors.textMuted}
              style={[s.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }]}
            />
          ) : (
            <Text style={[s.fieldValue, { color: colors.text }]} numberOfLines={1}>
              {profile.companyName}
            </Text>
          )}
        </FieldRow>

        <FieldRow label="Company Type" colors={colors}>
          {editing ? (
            <TextInput
              value={form.companyType}
              onChangeText={(text) => setForm((prev) => ({ ...prev, companyType: text }))}
              placeholder="e.g. law-firm"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              style={[s.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }]}
            />
          ) : (
            <Text style={[s.fieldValue, { color: colors.text }]} numberOfLines={1}>
              {prettify(profile.companyType)}
            </Text>
          )}
        </FieldRow>

        <FieldRow label="Website" colors={colors}>
          {editing ? (
            <TextInput
              value={form.website}
              onChangeText={(text) => setForm((prev) => ({ ...prev, website: text }))}
              placeholder="https://example.com"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="url"
              style={[s.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }]}
            />
          ) : (
            <Pressable onPress={handleOpenWebsite} disabled={!profile.website}>
              <Text style={[s.fieldValue, { color: profile.website ? colors.primary : colors.textMuted }]} numberOfLines={1}>
                {profile.website || "Not set"}
              </Text>
            </Pressable>
          )}
        </FieldRow>

        <FieldRow label="Contact Email" colors={colors}>
          <Text style={[s.fieldValue, { color: colors.text }]} numberOfLines={1}>
            {profile.email}
          </Text>
        </FieldRow>

        <FieldRow label="Role" colors={colors}>
          <View style={[s.badge, { backgroundColor: colors.surface }]}>
            <Text style={[s.badgeText, { color: colors.textMuted }]}>{prettify(profile.role)}</Text>
          </View>
        </FieldRow>

        <FieldRow label="Account Verified" colors={colors} last>
          <View style={[s.badge, { backgroundColor: profile.isVerified ? "#DCFCE7" : "#FEF3C7" }]}>
            <Text style={[s.badgeText, { color: profile.isVerified ? "#16A34A" : "#D97706" }]}>
              {profile.isVerified ? "Verified" : "Pending"}
            </Text>
          </View>
        </FieldRow>
      </View>

      <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
        <Text style={[s.cardTitle, { color: colors.text, marginBottom: 12 }]}>Subscription</Text>
        <View style={s.infoGrid}>
          <View style={[s.infoBox, { backgroundColor: colors.surface }]}>
            <Text style={[s.infoLabel, { color: colors.textMuted }]}>Plan</Text>
            <Text style={[s.infoValue, { color: colors.text }]}>{profile.subscriptionType ? prettify(profile.subscriptionType) : "Free"}</Text>
          </View>
          <View style={[s.infoBox, { backgroundColor: colors.surface }]}>
            <Text style={[s.infoLabel, { color: colors.textMuted }]}>Start</Text>
            <Text style={[s.infoValue, { color: colors.text }]}>{formatDate(profile.subscriptionStart)}</Text>
          </View>
          <View style={[s.infoBox, { backgroundColor: colors.surface }]}>
            <Text style={[s.infoLabel, { color: colors.textMuted }]}>Renews</Text>
            <Text style={[s.infoValue, { color: colors.text }]}>{formatDate(profile.subscriptionEnd)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function FieldRow({
  label,
  children,
  colors,
  last = false,
}: {
  label: string;
  children: ReactNode;
  colors: { border: string; textMuted: string };
  last?: boolean;
}) {
  return (
    <View style={[s.fieldRow, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <Text style={[s.fieldLabel, { color: colors.textMuted }]}>{label}</Text>
      <View style={s.fieldValueWrap}>{children}</View>
    </View>
  );
}

const s = StyleSheet.create({
  statsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  statCard: { width: "48%", borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 12 },
  statIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  statValue: { fontSize: 18, fontWeight: "800", marginBottom: 2 },
  statTitle: { fontSize: 12, fontWeight: "700", marginBottom: 2 },
  statSubtitle: { fontSize: 11 },

  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  cardHeaderTitle: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardHeaderActions: { flexDirection: "row", gap: 8 },
  cardTitle: { fontSize: 13, fontWeight: "800" },
  iconBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },

  fieldRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 10 },
  fieldLabel: { fontSize: 12, flex: 1 },
  fieldValueWrap: { flexShrink: 1, maxWidth: "62%", alignItems: "flex-end" },
  fieldValue: { fontSize: 13, fontWeight: "600", textAlign: "right" },
  input: {
    minWidth: 150,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    textAlign: "right",
  },

  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: "700" },

  infoGrid: { flexDirection: "row", gap: 10 },
  infoBox: { flex: 1, borderRadius: 12, padding: 12 },
  infoLabel: { fontSize: 10, fontWeight: "700", textTransform: "uppercase", marginBottom: 4 },
  infoValue: { fontSize: 12, fontWeight: "700" },
});
