import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import {
  AnimatedModal,
  listLayout,
  PressableScale,
  rowEntering,
  rowExiting,
  swapEntering,
  swapExiting,
} from "@/components/motion";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme";
import { useAuth } from "@/store/AuthContext";
import {
  addTeamMember,
  changeTeamMemberRole,
  getTeamMembers,
  getTeamOwner,
  removeOwner,
  revokeTeamMember,
  TeamMember,
  TeamMemberRole,
  TeamMemberStatus,
  TeamOwner,
} from "@/lib/teamAccess";
import { ChevronDownIcon, PlusIcon, UserPlusIcon, XIcon } from "./icons";

const MAX_MEMBERS = 5;

const STATUS_MAP: Record<TeamMemberStatus, { label: string; dot: string; bg: string; text: string }> = {
  active:   { label: "Active",   dot: "#22C55E", bg: "#DCFCE7", text: "#15803D" },
  pending:  { label: "Pending",  dot: "#FACC15", bg: "#FEF9C3", text: "#A16207" },
  inactive: { label: "Blocked",  dot: "#FB923C", bg: "#FFEDD5", text: "#C2410C" },
  revoked:  { label: "Revoked",  dot: "#9CA3AF", bg: "#F3F4F6", text: "#6B7280" },
};

// Same wording as the web dashboard's Team Access.
const ROLE_INFO: Record<TeamMemberRole, { label: string; hint: string; bg: string; text: string }> = {
  admin: {
    label: "Admin",
    hint:  "Same access as the owner, including billing. Can add, remove and change the role of anyone — the owner too. If the owner is removed, the first admin in the list becomes the owner.",
    bg:    "#E0E7FF",
    text:  "#4338CA",
  },
  member: {
    label: "Team member",
    hint:  "Dashboard and lead email settings. No billing or team management.",
    bg:    "#F3F4F6",
    text:  "#4B5563",
  },
};

function StatusBadge({ status }: { status: TeamMemberStatus }) {
  const tone = STATUS_MAP[status] ?? STATUS_MAP.revoked;
  return (
    <View style={[s.pill, { backgroundColor: tone.bg }]}>
      <View style={[s.statusDot, { backgroundColor: tone.dot }]} />
      <Text style={[s.pillText, { color: tone.text }]}>{tone.label}</Text>
    </View>
  );
}

function RoleBadge({ role, onPress, disabled }: { role: TeamMemberRole; onPress?: () => void; disabled?: boolean }) {
  const r = ROLE_INFO[role] ?? ROLE_INFO.member;
  const body = (
    <>
      <Text style={[s.pillText, { color: r.text }]}>{r.label}</Text>
      {onPress ? <ChevronDownIcon color={r.text} size={12} /> : null}
    </>
  );
  if (!onPress) return <View style={[s.pill, { backgroundColor: r.bg }]}>{body}</View>;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityLabel={`Change role, now ${r.label}`}
      style={[s.pill, { backgroundColor: r.bg, opacity: disabled ? 0.5 : 1 }]}
    >
      {body}
    </PressableScale>
  );
}

const SEGMENT_BORDER = 1;
const SEGMENT_PAD = 3;

/** Team member / Admin picker — the highlight slides to the chosen side. */
function RolePicker({
  value,
  onChange,
  disabled,
  colors,
}: {
  value: TeamMemberRole;
  onChange: (role: TeamMemberRole) => void;
  disabled?: boolean;
  colors: { surface: string; border: string; primary: string; primaryText: string; textMuted: string };
}) {
  const options = ["member", "admin"] as const;
  const [half, setHalf] = useState(0);
  const x = useSharedValue(0);

  useEffect(() => {
    // A short ease, not a spring: a spring overshoots and pushes the
    // highlight past the edge of the box.
    x.value = withTiming(options.indexOf(value) * half, { duration: 200, easing: Easing.out(Easing.cubic) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, half]);

  const highlight = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  const onLayout = (e: LayoutChangeEvent) => {
    // Inner width: minus the border (1) and padding (3) on each side.
    const w = (e.nativeEvent.layout.width - 2 * (SEGMENT_BORDER + SEGMENT_PAD)) / 2;
    if (w !== half) {
      x.value = options.indexOf(value) * w; // no slide on first layout
      setHalf(w);
    }
  };

  return (
    <View onLayout={onLayout} style={[s.segment, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {half > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[s.segmentHighlight, { width: half, backgroundColor: colors.primary }, highlight]}
        />
      )}
      {options.map((r) => {
        const selected = value === r;
        return (
          <Pressable
            key={r}
            onPress={() => onChange(r)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={s.segmentBtn}
          >
            <Text style={[s.segmentText, { color: selected ? colors.primaryText : colors.textMuted }]}>
              {ROLE_INFO[r].label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function TeamAccessView({
  isTeamMember = false,
  currentMemberEmail = null,
}: {
  /** A plain team member — they don't see team management at all. */
  isTeamMember?: boolean;
  /** The signed-in admin's own email — their own row can't be changed by themselves. */
  currentMemberEmail?: string | null;
}) {
  const { colors } = useTheme();
  const { accessToken, logout } = useAuth();
  const router = useRouter();

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [owner, setOwner] = useState<TeamOwner | null>(null);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  // Focused once the popup has finished opening — autoFocus while the Modal
  // is still animating in garbles the placeholder on iOS.
  const emailInputRef = useRef<TextInput>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamMemberRole>("member");
  const [adding, setAdding] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Signed in as an admin team member (the owner's session has no member email).
  const isAdminSession = !!currentMemberEmail;

  const load = useCallback(async () => {
    if (!accessToken) return;
    const [res, ownerRes] = await Promise.all([getTeamMembers(accessToken), getTeamOwner(accessToken)]);
    // Removed people don't show at all — there's no un-remove; just add them again.
    if (res.ok) setMembers(res.data.filter((m) => m.status !== "revoked"));
    if (ownerRes.ok) setOwner(ownerRes.data);
  }, [accessToken]);

  useEffect(() => {
    if (isTeamMember) return;
    (async () => {
      setLoading(true);
      await load();
      setLoading(false);
    })();
  }, [load, isTeamMember]);

  if (isTeamMember) return null;

  const activeCount = members.length;
  const atLimit = activeCount >= MAX_MEMBERS;

  const isSelf = (m: TeamMember) =>
    !!currentMemberEmail && m.email.toLowerCase() === currentMemberEmail.toLowerCase();

  // Who takes over if the owner is removed: the first active admin in the list
  // (the list is oldest-first). The backend makes the real decision.
  const successor = members.find((m) => m.role === "admin" && m.status === "active");

  const handleOpenAdd = () => {
    if (atLimit) {
      Alert.alert("Limit reached", "Member limit reached. Remove a member to add someone new.");
      return;
    }
    setError(null);
    setEmail("");
    setRole("member");
    setAddOpen(true);
  };

  const handleAdd = async () => {
    setError(null);
    const e = email.trim();
    if (!e) {
      setError("Email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
      setError("Enter a valid email address.");
      return;
    }
    if (atLimit) {
      setError(`Maximum of ${MAX_MEMBERS} members reached.`);
      return;
    }
    if (!accessToken) return;

    setAdding(true);
    const res = await addTeamMember(accessToken, e, role);
    setAdding(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }
    // Re-adding someone whose invite link expired resends it to the same
    // record, so replace that row instead of adding a duplicate.
    const added = res.data;
    setMembers((prev) =>
      prev.some((m) => m.id === added.id)
        ? prev.map((m) => (m.id === added.id ? added : m))
        : [...prev, added],
    );
    setAddOpen(false);
    Alert.alert("Invitation sent", `Verification email sent to ${e}.`);
  };

  const handleRemove = (member: TeamMember) => {
    Alert.alert("Remove member?", `${member.email} will lose access right away.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          if (!accessToken) return;
          setActionId(member.id);
          const res = await revokeTeamMember(accessToken, member.id);
          setActionId(null);
          if (!res.ok) {
            Alert.alert("Couldn't remove member", res.message);
            return;
          }
          setMembers((prev) => prev.filter((m) => m.id !== member.id));
        },
      },
    ]);
  };

  const applyRole = async (member: TeamMember, next: TeamMemberRole) => {
    if (next === member.role || !accessToken) return;
    setActionId(member.id);
    const res = await changeTeamMemberRole(accessToken, member.id, next);
    setActionId(null);
    if (!res.ok) {
      Alert.alert("Couldn't change role", res.message);
      return;
    }
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, role: next } : m)));
  };

  const handleRolePress = (member: TeamMember) => {
    Alert.alert(`Role for ${member.email}`, undefined, [
      { text: "Team member", onPress: () => void applyRole(member, "member") },
      { text: "Admin", onPress: () => void applyRole(member, "admin") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleRemoveOwner = () => {
    if (!owner) return;
    const selfTakesOver = !!successor && isSelf(successor);
    const newOwner = successor ? (selfTakesOver ? "You" : successor.email) : "The first admin in the list";
    const lines = [
      `• ${owner.email} will lose all access and be signed out everywhere.`,
      `• ${newOwner} ${selfTakesOver ? "become" : "becomes"} the new owner (first admin in the list).`,
      "• All chats, leads, settings and billing stay as they are. Invoices go to the new owner.",
      "• The current owner gets an email about this.",
      ...(selfTakesOver ? ["• You'll be signed out, then sign in again with your email using a sign-in code."] : []),
    ];
    Alert.alert("Remove the owner?", lines.join("\n\n"), [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove owner",
        style: "destructive",
        onPress: async () => {
          if (!accessToken) return;
          setActionId("owner");
          const res = await removeOwner(accessToken);
          setActionId(null);
          if (!res.ok) {
            Alert.alert("Couldn't remove the owner", res.message);
            return;
          }
          if (res.data.you_are_new_owner) {
            // This admin session ended with the transfer — sign in again as the owner.
            Alert.alert("You're now the owner", "Sign in again with your email to continue.", [
              {
                text: "OK",
                onPress: async () => {
                  await logout();
                  router.replace("/login");
                },
              },
            ]);
          } else {
            Alert.alert("Owner removed", `${res.data.new_owner_email} is now the owner.`);
            await load();
          }
        },
      },
    ]);
  };

  return (
    <Animated.View
      layout={listLayout}
      style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
    >
      <View style={s.cardHeader}>
        <View style={s.cardHeaderTitle}>
          <UserPlusIcon color={colors.textMuted} />
          <Text style={[s.cardTitle, { color: colors.text }]}>Team Access</Text>
        </View>
        <View style={s.cardHeaderActions}>
          <View style={[s.countBadge, { backgroundColor: colors.surface }]}>
            <Text style={[s.countText, { color: colors.textMuted }]}>
              {activeCount} / {MAX_MEMBERS}
            </Text>
          </View>
          <PressableScale
            onPress={handleOpenAdd}
            accessibilityLabel="Add a team member"
            scaleTo={0.86}
            style={[s.addIconBtn, { backgroundColor: colors.primary, opacity: atLimit ? 0.5 : 1 }]}
            hitSlop={8}
          >
            <PlusIcon color={colors.primaryText} size={16} />
          </PressableScale>
        </View>
      </View>

      <Text style={[s.intro, { color: colors.textMuted }]}>
        People below can sign in to this dashboard with their email.
      </Text>

      {loading ? (
        <Animated.View exiting={swapExiting}>
          <ActivityIndicator style={{ marginVertical: 20 }} color={colors.primary} />
        </Animated.View>
      ) : (
        <>
          {/* Owner — counts as an admin; any admin can remove them */}
          {owner && (
            <Animated.View
              entering={rowEntering}
              exiting={rowExiting}
              layout={listLayout}
              style={[s.memberRow, { borderBottomColor: colors.border }]}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[s.memberEmail, { color: colors.text }]} numberOfLines={1}>
                  {owner.email}
                  {!isAdminSession ? <Text style={{ color: colors.textMuted, fontWeight: "500" }}> (you)</Text> : null}
                </Text>
                <View style={s.badgeRow}>
                  <RoleBadge role="admin" />
                  <View style={[s.pill, { backgroundColor: "#FEF3C7" }]}>
                    <Text style={[s.pillText, { color: "#92400E" }]}>👑 Owner</Text>
                  </View>
                </View>
              </View>
              {isAdminSession && (
                <PressableScale
                  onPress={handleRemoveOwner}
                  disabled={actionId === "owner"}
                  scaleTo={0.86}
                  accessibilityLabel={`Remove the owner ${owner.email}`}
                  style={[s.actionBtn, { borderColor: "#FCA5A5", opacity: actionId === "owner" ? 0.5 : 1 }]}
                >
                  <XIcon color={colors.danger} size={14} />
                </PressableScale>
              )}
            </Animated.View>
          )}

          {members.length === 0 ? (
            <Animated.View entering={swapEntering} exiting={swapExiting} layout={listLayout}>
              <Text style={[s.emptyText, { color: colors.textMuted }]}>No team members added yet.</Text>
            </Animated.View>
          ) : (
            members.map((m) => {
              const self = isSelf(m);
              const busy = actionId === m.id;
              return (
                <Animated.View
                  key={m.id}
                  entering={rowEntering}
                  exiting={rowExiting}
                  layout={listLayout}
                  style={[s.memberRow, { borderBottomColor: colors.border }]}
                >
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[s.memberEmail, { color: colors.text }]} numberOfLines={1}>
                      {m.email}
                      {self ? <Text style={{ color: colors.textMuted, fontWeight: "500" }}> (you)</Text> : null}
                    </Text>
                    <View style={s.badgeRow}>
                      <StatusBadge status={m.status} />
                      <RoleBadge
                        role={m.role ?? "member"}
                        onPress={self ? undefined : () => handleRolePress(m)}
                        disabled={busy}
                      />
                    </View>
                  </View>
                  {!self && (
                    <PressableScale
                      onPress={() => handleRemove(m)}
                      disabled={busy}
                      scaleTo={0.86}
                      accessibilityLabel={`Remove ${m.email}`}
                      style={[s.actionBtn, { borderColor: "#FCA5A5", opacity: busy ? 0.5 : 1 }]}
                    >
                      {busy ? <ActivityIndicator size="small" color={colors.danger} /> : <XIcon color={colors.danger} size={14} />}
                    </PressableScale>
                  )}
                </Animated.View>
              );
            })
          )}
        </>
      )}

      <AnimatedModal
        visible={addOpen}
        onClose={() => setAddOpen(false)}
        dismissable={!adding}
        onShow={() => setTimeout(() => emailInputRef.current?.focus(), 50)}
      >
        <View style={[s.modalSheet, { backgroundColor: colors.surfaceElevated }]}>
          <View style={s.modalHeader}>
            <Text style={[s.cardTitle, { color: colors.text }]}>Add a team member</Text>
            <Pressable onPress={() => setAddOpen(false)} disabled={adding} hitSlop={8}>
              <XIcon color={colors.textMuted} size={18} />
            </Pressable>
          </View>

          <TextInput
            ref={emailInputRef}
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            editable={!adding}
            onSubmitEditing={handleAdd}
            style={[s.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }]}
          />

          <RolePicker value={role} onChange={setRole} disabled={adding} colors={colors} />

          {error ? (
            <Text style={[s.hintText, { color: colors.danger }]}>{error}</Text>
          ) : (
            <Text style={[s.hintText, { color: colors.textMuted }]}>
              <Text style={{ fontWeight: "800", color: colors.text }}>{ROLE_INFO[role].label}: </Text>
              {ROLE_INFO[role].hint}
            </Text>
          )}

          <PressableScale
            onPress={handleAdd}
            disabled={adding}
            scaleTo={0.97}
            style={[s.addBtn, { backgroundColor: colors.primary, opacity: adding ? 0.7 : 1 }]}
          >
            {adding ? (
              <ActivityIndicator size="small" color={colors.primaryText} />
            ) : (
              <>
                <UserPlusIcon color={colors.primaryText} size={16} />
                <Text style={[s.addBtnText, { color: colors.primaryText }]}>Send Invite</Text>
              </>
            )}
          </PressableScale>
        </View>
      </AnimatedModal>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  cardHeaderTitle: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardHeaderActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 13, fontWeight: "800" },
  intro: { fontSize: 12, marginBottom: 4 },
  countBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  countText: { fontSize: 11, fontWeight: "700" },
  addIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  input: { letterSpacing: 0, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  hintText: { fontSize: 11, lineHeight: 16, marginTop: 10 },
  segment: {
    flexDirection: "row",
    borderWidth: SEGMENT_BORDER,
    borderRadius: 10,
    padding: SEGMENT_PAD,
    marginTop: 10,
    overflow: "hidden",
  },
  segmentBtn: { flex: 1, borderRadius: 8, paddingVertical: 8, alignItems: "center" },
  segmentHighlight: { position: "absolute", top: SEGMENT_PAD, bottom: SEGMENT_PAD, left: SEGMENT_PAD, borderRadius: 8 },
  segmentText: { fontSize: 12, fontWeight: "700" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 14,
  },
  addBtnText: { fontSize: 13, fontWeight: "800" },

  emptyText: { fontSize: 12, textAlign: "center", paddingVertical: 20 },

  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  memberEmail: { fontSize: 13, fontWeight: "700" },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 },

  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 10.5, fontWeight: "700" },

  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },

  modalSheet: { width: "100%", maxWidth: 340, borderRadius: 18, padding: 18 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
});
