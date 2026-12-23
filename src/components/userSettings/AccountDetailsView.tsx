import { ReactNode, useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import { useTheme } from "@/theme";
import {
  AnimatedModal,
  listLayout,
  PressableScale,
  rowEntering,
  rowExiting,
  sectionEntering,
  swapEntering,
  swapExiting,
} from "@/components/motion";
import { isRestrictedTeamMember, useAuth } from "@/store/AuthContext";
import { COMPANY_TYPE_OPTIONS } from "@/constants/companyTypes";
import { SkeletonBlock } from "@/components/Skeleton";
import { getUserProfile, updateUserProfile } from "@/lib/userProfile";
import { getUserFullDetails } from "@/lib/userFull";
import { getKnowledgeStatus } from "@/lib/knowledgeBase";
import {
  BrainIcon,
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  PencilIcon,
  RefreshIcon,
  SaveIcon,
  ShieldIcon,
  XIcon,
} from "./icons";
import { LeadNotificationsView } from "./LeadNotificationsView";
import { TeamAccessView } from "./TeamAccessView";
import { ProfileForm, UserProfile } from "./types";

const EMPTY_PROFILE: UserProfile = {
  companyName: "",
  companyType: "other",
  website: null,
  email: "",
  role: "organization",
  isActive: true,
  isVerified: false,
  hasPaidSubscription: false,
  subscriptionType: null,
  subscriptionStart: null,
  subscriptionEnd: null,
  isTrained: false,
  trainScore: 0,
  trainUpdateCount: 0,
  trainUpdateLimit: 10,
  entriesStored: 0,
  createdAt: "",
  updatedAt: "",
};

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

function formatCompanyType(value: string): string {
  return COMPANY_TYPE_OPTIONS.find((o) => o.value === value)?.label ?? prettify(value);
}

export function AccountDetailsView() {
  const { colors } = useTheme();
  const { user, accessToken } = useAuth();
  const companyId = user?.id ?? null;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile>(EMPTY_PROFILE);
  const [form, setForm] = useState<ProfileForm>({
    companyName: "",
    companyType: "other",
    website: "",
  });

  const loadUser = useCallback(
    async (showRefresh = false) => {
      if (!companyId || !accessToken) return;
      if (showRefresh) setRefreshing(true);

      const [profileRes, fullRes, statusRes] = await Promise.all([
        getUserProfile(accessToken),
        getUserFullDetails(accessToken, companyId),
        getKnowledgeStatus(accessToken, companyId),
      ]);

      setProfile((prev) => {
        const next: UserProfile = { ...prev };
        if (profileRes.ok) {
          next.companyName = profileRes.data.companyName || next.companyName;
          next.companyType = profileRes.data.companyType || next.companyType;
          next.website = profileRes.data.website;
        }
        if (fullRes.ok) {
          next.email = fullRes.data.email;
          next.role = fullRes.data.role;
          next.isActive = fullRes.data.is_active;
          next.isVerified = fullRes.data.is_verified;
          next.hasPaidSubscription = fullRes.data.has_paid_subscription;
          next.subscriptionType = fullRes.data.subscription_type;
          next.subscriptionStart = fullRes.data.subscription_start_date;
          next.subscriptionEnd = fullRes.data.subscription_end_date;
          next.createdAt = fullRes.data.created_at;
          next.updatedAt = fullRes.data.updated_at;
        }
        // Training numbers come from the knowledge-base status endpoint, not
        // the user record — the user record's train_data doesn't carry
        // entries_stored/pages_crawled, so it would always read as zero.
        if (statusRes.ok) {
          next.isTrained = statusRes.data.is_trained;
          next.trainScore = statusRes.data.quality_score;
          next.trainUpdateCount = statusRes.data.update_count;
          next.trainUpdateLimit = statusRes.data.update_limit;
          next.entriesStored = statusRes.data.entries_stored;
        }
        return next;
      });

      setRefreshing(false);
    },
    [companyId, accessToken],
  );

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadUser(false);
      setLoading(false);
    })();
  }, [loadUser]);

  const handleRefresh = () => {
    void loadUser(true);
  };

  const handleEdit = () => {
    setSaveError(null);
    setForm({
      companyName: profile.companyName,
      companyType: profile.companyType,
      website: profile.website ?? "",
    });
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setSaveError(null);
  };

  const handleSave = async () => {
    if (!accessToken) return;
    setSaveError(null);
    if (!form.companyName.trim()) {
      setSaveError("Company name is required.");
      return;
    }
    setSaving(true);
    const res = await updateUserProfile(accessToken, {
      companyName: form.companyName.trim(),
      companyType: form.companyType,
      website: form.website.trim(),
    });
    setSaving(false);

    if (!res.ok) {
      setSaveError(res.message);
      return;
    }
    setProfile((prev) => ({
      ...prev,
      companyName: res.data.companyName || prev.companyName,
      companyType: res.data.companyType || prev.companyType,
      website: res.data.website,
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

  if (loading) {
    return (
      <View>
        <View style={s.statsGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <View key={i} style={[s.statCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
              <SkeletonBlock style={{ width: 36, height: 36, borderRadius: 10, marginBottom: 10 }} />
              <SkeletonBlock style={{ width: 60, height: 18, marginBottom: 6 }} />
              <SkeletonBlock style={{ width: 90, height: 12 }} />
            </View>
          ))}
        </View>
        <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <SkeletonBlock style={{ width: 140, height: 16, marginBottom: 14 }} />
          {Array.from({ length: 4 }).map((_, i) => (
            <View key={i} style={s.fieldRow}>
              <SkeletonBlock style={{ width: 80, height: 12 }} />
              <SkeletonBlock style={{ width: 110, height: 12 }} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <Animated.View entering={swapEntering}>
      <View style={s.statsGrid}>
        {stats.map((stat, i) => (
          <Animated.View
            key={stat.title}
            entering={sectionEntering(i)}
            style={[s.statCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
          >
            <View style={[s.statIconWrap, { backgroundColor: stat.tint }]}>
              <stat.Icon color={stat.iconColor} />
            </View>
            <Text style={[s.statValue, { color: colors.text }]} numberOfLines={1}>
              {stat.value}
            </Text>
            <Text style={[s.statTitle, { color: colors.text }]}>{stat.title}</Text>
            <Text style={[s.statSubtitle, { color: colors.textMuted }]}>{stat.subtitle}</Text>
          </Animated.View>
        ))}
      </View>

      <Animated.View
        layout={listLayout}
        entering={sectionEntering(4)}
        style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
      >
        <View style={s.cardHeader}>
          <View style={s.cardHeaderTitle}>
            <BuildingIcon color={colors.textMuted} />
            <Text style={[s.cardTitle, { color: colors.text }]}>Company Profile</Text>
          </View>
          <View style={s.cardHeaderActions}>
            {!editing ? (
              <Animated.View key="view" entering={swapEntering} exiting={swapExiting} style={s.cardHeaderActions}>
                <PressableScale
                  scaleTo={0.86}
                  onPress={handleRefresh}
                  disabled={refreshing}
                  style={[s.iconBtn, { backgroundColor: colors.surface, opacity: refreshing ? 0.5 : 1 }]}
                  hitSlop={8}
                >
                  {refreshing ? (
                    <ActivityIndicator size="small" color={colors.text} />
                  ) : (
                    <RefreshIcon color={colors.text} size={16} />
                  )}
                </PressableScale>
                <PressableScale scaleTo={0.86} onPress={handleEdit} style={[s.iconBtn, { backgroundColor: colors.surface }]} hitSlop={8}>
                  <PencilIcon color={colors.text} size={16} />
                </PressableScale>
              </Animated.View>
            ) : (
              <Animated.View key="edit" entering={swapEntering} exiting={swapExiting} style={s.cardHeaderActions}>
                <PressableScale scaleTo={0.86} onPress={handleCancel} disabled={saving} style={[s.iconBtn, { backgroundColor: colors.surface }]} hitSlop={8}>
                  <XIcon color={colors.text} size={16} />
                </PressableScale>
                <PressableScale scaleTo={0.86} onPress={handleSave} disabled={saving} style={[s.iconBtn, { backgroundColor: colors.primary }]} hitSlop={8}>
                  {saving ? <ActivityIndicator size="small" color={colors.primaryText} /> : <SaveIcon color={colors.primaryText} size={16} />}
                </PressableScale>
              </Animated.View>
            )}
          </View>
        </View>

        {saveError ? (
          <Animated.View
            entering={rowEntering}
            exiting={rowExiting}
            style={[s.errorBox, { backgroundColor: colors.danger + "15" }]}
          >
            <Text style={[s.errorText, { color: colors.danger }]}>{saveError}</Text>
          </Animated.View>
        ) : null}

        <FieldRow label="Company Name" colors={colors}>
          {editing ? (
            <TextInput
              value={form.companyName}
              onChangeText={(text) => setForm((prev) => ({ ...prev, companyName: text }))}
              placeholder="Enter company name"
              placeholderTextColor={colors.textMuted}
              editable={!saving}
              style={[s.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }]}
            />
          ) : (
            <Text style={[s.fieldValue, { color: colors.text }]} numberOfLines={1}>
              {profile.companyName || "Not set"}
            </Text>
          )}
        </FieldRow>

        <FieldRow label="Company Type" colors={colors}>
          {editing ? (
            <Pressable
              onPress={() => setTypeMenuOpen(true)}
              disabled={saving}
              style={[s.input, s.dropdownField, { borderColor: colors.border, backgroundColor: colors.surface }]}
            >
              <Text style={{ color: colors.text, fontSize: 13 }} numberOfLines={1}>
                {formatCompanyType(form.companyType)}
              </Text>
              <ChevronDownIcon color={colors.textMuted} />
            </Pressable>
          ) : (
            <Text style={[s.fieldValue, { color: colors.text }]} numberOfLines={1}>
              {formatCompanyType(profile.companyType)}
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
              editable={!saving}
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
            {profile.email || "—"}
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
      </Animated.View>

      <Animated.View
        entering={sectionEntering(5)}
        style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
      >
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
      </Animated.View>

      {/* Admins get the owner's full access; only plain members can't manage the team. */}
      <TeamAccessView
        isTeamMember={isRestrictedTeamMember(user)}
        currentMemberEmail={user?.isTeamMember ? (user.teamMemberEmail ?? null) : null}
      />
      <LeadNotificationsView />

      <AnimatedModal visible={typeMenuOpen} onClose={() => setTypeMenuOpen(false)}>
        <View style={[s.menuSheet, { backgroundColor: colors.surfaceElevated }]}>
          <Text style={[s.menuTitle, { color: colors.textMuted }]}>Company type</Text>
          {COMPANY_TYPE_OPTIONS.map((opt) => {
            const selected = opt.value === form.companyType;
            return (
              <PressableScale
                key={opt.value}
                scaleTo={0.98}
                onPress={() => {
                  setForm((prev) => ({ ...prev, companyType: opt.value }));
                  setTypeMenuOpen(false);
                }}
                style={[s.menuOption, selected && { backgroundColor: colors.surface }]}
              >
                <Text style={[s.menuOptionText, { color: selected ? colors.text : colors.textMuted }]}>
                  {opt.label}
                </Text>
                {selected && <CheckIcon color={colors.primary} />}
              </PressableScale>
            );
          })}
        </View>
      </AnimatedModal>
    </Animated.View>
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

  errorBox: { borderRadius: 10, padding: 10, marginBottom: 6 },
  errorText: { fontSize: 12, fontWeight: "600" },

  fieldRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 10 },
  fieldLabel: { fontSize: 12, flex: 1 },
  fieldValueWrap: { flexShrink: 1, maxWidth: "62%", alignItems: "flex-end" },
  fieldValue: { fontSize: 13, fontWeight: "600", textAlign: "right" },
  input: {
    letterSpacing: 0,
    minWidth: 150,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    textAlign: "right",
  },
  dropdownField: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },

  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: "700" },

  infoGrid: { flexDirection: "row", gap: 10 },
  infoBox: { flex: 1, borderRadius: 12, padding: 12 },
  infoLabel: { fontSize: 10, fontWeight: "700", textTransform: "uppercase", marginBottom: 4 },
  infoValue: { fontSize: 12, fontWeight: "700" },

  menuSheet: { width: "100%", maxWidth: 320, borderRadius: 16, padding: 10 },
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
});
