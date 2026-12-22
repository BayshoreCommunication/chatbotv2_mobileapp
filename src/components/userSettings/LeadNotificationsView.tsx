import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
  swapEntering,
} from "@/components/motion";
import { useAuth } from "@/store/AuthContext";
import {
  cancelLeadNotificationInvite,
  getLeadNotificationSettings,
  inviteLeadNotificationEmail,
  LeadNotificationSettings,
  removeLeadNotificationEmail,
} from "@/lib/leadNotifications";
import { EnvelopeIcon } from "@/components/leads/icons";
import { PlusIcon, XIcon } from "./icons";

type Tone = "green" | "yellow" | "gray";
const TONES: Record<Tone, { bg: string; text: string }> = {
  green:  { bg: "#DCFCE7", text: "#15803D" },
  yellow: { bg: "#FEF9C3", text: "#A16207" },
  gray:   { bg: "#F3F4F6", text: "#4B5563" },
};

function Badge({ tone, label }: { tone: Tone; label: string }) {
  return (
    <View style={[s.pill, { backgroundColor: TONES[tone].bg }]}>
      <Text style={[s.pillText, { color: TONES[tone].text }]}>{label}</Text>
    </View>
  );
}

/**
 * Lead Email Notifications — the same section as the web dashboard's User
 * Settings. Every new lead is emailed to the account email, plus (on the
 * Professional and Advanced plans) up to `max_emails` confirmed addresses.
 * Open to the owner and every team member; the backend enforces the plan.
 */
export function LeadNotificationsView() {
  const { colors } = useTheme();
  const { accessToken, user } = useAuth();
  const companyId = user?.id ?? null;

  const [settings, setSettings] = useState<LeadNotificationSettings | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  // Focused once the popup has finished opening — autoFocus while the Modal
  // is still animating in garbles the placeholder on iOS.
  const emailInputRef = useRef<TextInput>(null);
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken || !companyId) return;
    const res = await getLeadNotificationSettings(accessToken, companyId);
    if (res.ok) {
      setSettings(res.data);
      setLoadFailed(false);
    } else {
      setLoadFailed(true);
    }
  }, [accessToken, companyId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loadFailed) return null;

  const card = [s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }];

  if (!settings) {
    return (
      <Animated.View layout={listLayout} style={card}>
        <ActivityIndicator style={{ marginVertical: 20 }} color={colors.primary} />
      </Animated.View>
    );
  }

  const { available, owner_email, emails, max_emails } = settings;
  const pending = settings.pending ?? [];
  // Waiting invites hold a slot too (the backend counts them the same way).
  const usedSlots = emails.length + pending.length;
  const atLimit = usedSlots >= max_emails;

  const handleAdd = async () => {
    setError(null);
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!accessToken || !companyId) return;
    // This only emails a confirmation link. The address is added — and starts
    // receiving lead emails — once someone opens that link.
    setAdding(true);
    const res = await inviteLeadNotificationEmail(accessToken, companyId, value);
    setAdding(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    const invite = res.data;
    setSettings((cur) =>
      cur ? { ...cur, pending: [...(cur.pending ?? []).filter((p) => p.email !== invite.email), invite] } : cur,
    );
    setEmail("");
    setAddOpen(false);
    Alert.alert("Link sent", `Confirmation link sent to ${invite.email}.`);
  };

  const handleOpenAdd = () => {
    if (atLimit) {
      Alert.alert(
        "Limit reached",
        `You've reached the maximum of ${max_emails} emails (pending ones included). Remove one to add another.`,
      );
      return;
    }
    setError(null);
    setEmail("");
    setAddOpen(true);
  };

  const confirmRemove = (id: string, address: string, isPending: boolean) => {
    Alert.alert(
      "Remove email?",
      isPending
        ? `The invite to ${address} is cancelled and its link stops working.`
        : `New leads will no longer be emailed to ${address}.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            if (!accessToken || !companyId) return;
            setBusyId(id);
            const res = isPending
              ? await cancelLeadNotificationInvite(accessToken, companyId, id)
              : await removeLeadNotificationEmail(accessToken, companyId, id);
            setBusyId(null);
            if (!res.ok) {
              Alert.alert("Couldn't remove this email", res.message);
              return;
            }
            setSettings((cur) =>
              cur
                ? isPending
                  ? { ...cur, pending: (cur.pending ?? []).filter((p) => p.id !== id) }
                  : { ...cur, emails: cur.emails.filter((e) => e.id !== id) }
                : cur,
            );
          },
        },
      ],
    );
  };

  const removeBtn = (id: string, address: string, isPending: boolean) => (
    <PressableScale
      onPress={() => confirmRemove(id, address, isPending)}
      disabled={busyId === id}
      scaleTo={0.86}
      accessibilityLabel={`Remove ${address}`}
      style={[s.actionBtn, { borderColor: "#FCA5A5", opacity: busyId === id ? 0.5 : 1 }]}
    >
      {busyId === id ? <ActivityIndicator size="small" color={colors.danger} /> : <XIcon color={colors.danger} size={14} />}
    </PressableScale>
  );

  return (
    <Animated.View layout={listLayout} style={card}>
      <View style={s.cardHeader}>
        <View style={s.cardHeaderTitle}>
          <EnvelopeIcon color={colors.textMuted} size={16} />
          <Text style={[s.cardTitle, { color: colors.text }]}>Lead Email Notifications</Text>
        </View>
        {available ? (
          <View style={s.cardHeaderActions}>
            <View style={[s.countBadge, { backgroundColor: colors.surface }]}>
              <Text style={[s.countText, { color: colors.textMuted }]}>
                {usedSlots} / {max_emails}
              </Text>
            </View>
            <PressableScale
              onPress={handleOpenAdd}
              accessibilityLabel="Add an email"
              scaleTo={0.86}
              style={[s.addIconBtn, { backgroundColor: colors.primary, opacity: atLimit ? 0.5 : 1 }]}
              hitSlop={8}
            >
              <PlusIcon color={colors.primaryText} size={16} />
            </PressableScale>
          </View>
        ) : (
          <View style={[s.countBadge, { backgroundColor: colors.secondaryLight }]}>
            <Text style={[s.countText, { color: colors.secondaryDark }]}>Professional plan</Text>
          </View>
        )}
      </View>

      <Text style={[s.intro, { color: colors.textMuted }]}>
        Every new lead your AI assistant captures is emailed to the addresses below.
      </Text>

      {/* Account email — always gets lead emails */}
      <Animated.View entering={swapEntering} style={[s.row, { borderBottomColor: colors.border }]}>
        <Text style={[s.email, { color: colors.text }]} numberOfLines={1}>
          {owner_email}
        </Text>
        <Badge tone="gray" label="Account email" />
      </Animated.View>

      {available &&
        emails.map((entry) => (
          <Animated.View
            key={entry.id}
            entering={rowEntering}
            exiting={rowExiting}
            layout={listLayout}
            style={[s.row, { borderBottomColor: colors.border }]}
          >
            <Text style={[s.email, { color: colors.text }]} numberOfLines={1}>
              {entry.email}
            </Text>
            <Badge tone="green" label="Verified" />
            {removeBtn(entry.id, entry.email, false)}
          </Animated.View>
        ))}

      {available &&
        pending.map((entry) => (
          <Animated.View
            key={entry.id}
            entering={rowEntering}
            exiting={rowExiting}
            layout={listLayout}
            style={[s.row, { borderBottomColor: colors.border }]}
          >
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[s.email, { color: colors.text }]} numberOfLines={1}>
                {entry.email}
              </Text>
              <Text style={[s.sub, { color: colors.textMuted }]} numberOfLines={1}>
                Waiting for the link in the email to be opened
              </Text>
            </View>
            <Badge tone="yellow" label="Pending" />
            {removeBtn(entry.id, entry.email, true)}
          </Animated.View>
        ))}

      {available ? (
        <AnimatedModal
          visible={addOpen}
          onClose={() => setAddOpen(false)}
          dismissable={!adding}
          onShow={() => setTimeout(() => emailInputRef.current?.focus(), 50)}
        >
          <View style={[s.modalSheet, { backgroundColor: colors.surfaceElevated }]}>
            <View style={s.modalHeader}>
              <Text style={[s.cardTitle, { color: colors.text }]}>Add another email</Text>
              <Pressable onPress={() => setAddOpen(false)} disabled={adding} hitSlop={8}>
                <XIcon color={colors.textMuted} size={18} />
              </Pressable>
            </View>

            <TextInput
              ref={emailInputRef}
              value={email}
              onChangeText={setEmail}
              placeholder="sales@yourcompany.com"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              editable={!adding}
              onSubmitEditing={handleAdd}
              style={[s.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }]}
            />

            {error ? (
              <Text style={[s.hint, { color: colors.danger }]}>{error}</Text>
            ) : (
              <Text style={[s.hint, { color: colors.textMuted }]}>
                We&apos;ll email a confirmation link. Once it&apos;s opened, the address is added and starts receiving new leads.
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
                  <EnvelopeIcon color={colors.primaryText} size={16} />
                  <Text style={[s.addBtnText, { color: colors.primaryText }]}>Send Link</Text>
                </>
              )}
            </PressableScale>
          </View>
        </AnimatedModal>
      ) : (
        <Animated.View entering={swapEntering} style={[s.addBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[s.lockedText, { color: colors.text }]}>
            🔒 Send new leads to up to {max_emails} more emails, such as your sales team.
          </Text>
          <Text style={[s.hint, { color: colors.textMuted }]}>
            Available on the Professional and Advanced plans. You can upgrade from the web dashboard.
          </Text>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10, gap: 8 },
  cardHeaderTitle: { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 },
  cardHeaderActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  addIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: 13, fontWeight: "800" },
  countBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  countText: { fontSize: 11, fontWeight: "700" },
  intro: { fontSize: 12, marginBottom: 4 },

  row: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 12, borderBottomWidth: 1 },
  email: { flex: 1, minWidth: 0, fontSize: 13, fontWeight: "700" },
  sub: { fontSize: 11, marginTop: 2 },

  pill: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  pillText: { fontSize: 10.5, fontWeight: "700" },

  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },

  addBox: { borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 14 },
  input: { letterSpacing: 0, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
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
  hint: { fontSize: 11, lineHeight: 16, marginTop: 8 },
  lockedText: { fontSize: 12.5, fontWeight: "600", lineHeight: 18 },

  modalSheet: { width: "100%", maxWidth: 340, borderRadius: 18, padding: 18 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
});
