import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useTheme } from "@/theme";
import { useAuth } from "@/store/AuthContext";
import {
  addTeamMember,
  getTeamMembers,
  revokeTeamMember,
  toggleTeamMember,
  TeamMember,
  TeamMemberStatus,
} from "@/lib/teamAccess";
import { BlockIcon, CheckIcon, PlusIcon, UserPlusIcon, XIcon } from "./icons";

const MAX_MEMBERS = 5;

const STATUS_MAP: Record<TeamMemberStatus, { label: string; dot: string; bg: string; text: string }> = {
  active:   { label: "Active",   dot: "#22C55E", bg: "#DCFCE7", text: "#15803D" },
  pending:  { label: "Pending",  dot: "#FACC15", bg: "#FEF9C3", text: "#A16207" },
  inactive: { label: "Blocked",  dot: "#FB923C", bg: "#FFEDD5", text: "#C2410C" },
  revoked:  { label: "Revoked",  dot: "#9CA3AF", bg: "#F3F4F6", text: "#6B7280" },
};

function StatusBadge({ status }: { status: TeamMemberStatus }) {
  const tone = STATUS_MAP[status] ?? STATUS_MAP.revoked;
  return (
    <View style={[s.statusBadge, { backgroundColor: tone.bg }]}>
      <View style={[s.statusDot, { backgroundColor: tone.dot }]} />
      <Text style={[s.statusText, { color: tone.text }]}>{tone.label}</Text>
    </View>
  );
}

export function TeamAccessView({ isTeamMember = false }: { isTeamMember?: boolean }) {
  const { colors } = useTheme();
  const { accessToken } = useAuth();

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    const res = await getTeamMembers(accessToken);
    if (res.ok) setMembers(res.data);
  }, [accessToken]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await load();
      setLoading(false);
    })();
  }, [load]);

  if (isTeamMember) return null;

  const activeCount = members.filter((m) => m.status !== "revoked").length;
  const atLimit = activeCount >= MAX_MEMBERS;

  const handleAdd = async () => {
    setError(null);
    const n = name.trim();
    const e = email.trim();
    if (!n || !e) {
      setError("Name and email are required.");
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
    const res = await addTeamMember(accessToken, n, e);
    setAdding(false);

    if (!res.ok) {
      Alert.alert("Failed to add member", res.message);
      return;
    }
    setMembers((prev) => [res.data, ...prev]);
    setName("");
    setEmail("");
    setAddOpen(false);
    Alert.alert("Invitation sent", `Verification email sent to ${e}.`);
  };

  const handleOpenAdd = () => {
    if (atLimit) {
      Alert.alert("Limit reached", `Maximum of ${MAX_MEMBERS} members reached. Revoke a member to add someone new.`);
      return;
    }
    setError(null);
    setName("");
    setEmail("");
    setAddOpen(true);
  };

  const handleToggle = async (member: TeamMember) => {
    if (!accessToken) return;
    const next = member.status === "inactive" ? "active" : "inactive";
    setActionId(member.id);
    const res = await toggleTeamMember(accessToken, member.id, next);
    setActionId(null);

    if (!res.ok) {
      Alert.alert("Failed to update member", res.message);
      return;
    }
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, status: next } : m)));
  };

  const handleRevoke = async (id: string) => {
    if (!accessToken) return;
    setActionId(id);
    const res = await revokeTeamMember(accessToken, id);
    setActionId(null);

    if (!res.ok) {
      Alert.alert("Failed to revoke access", res.message);
      return;
    }
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status: "revoked" } : m)));
  };

  return (
    <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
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
          <Pressable
            onPress={handleOpenAdd}
            style={[s.addIconBtn, { backgroundColor: colors.secondary, opacity: atLimit ? 0.5 : 1 }]}
            hitSlop={8}
          >
            <PlusIcon color={colors.secondaryText} size={16} />
          </Pressable>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginVertical: 20 }} color={colors.primary} />
      ) : members.length === 0 ? (
        <Text style={[s.emptyText, { color: colors.textMuted }]}>No team members added yet.</Text>
      ) : (
        members.map((m) => (
          <View key={m.id} style={[s.memberRow, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[s.memberName, { color: colors.text }]} numberOfLines={1}>
                {m.name}
              </Text>
              <Text style={[s.memberEmail, { color: colors.textMuted }]} numberOfLines={1}>
                {m.email}
              </Text>
            </View>
            <StatusBadge status={m.status} />
            {(m.status === "active" || m.status === "inactive") && (
              <Pressable
                onPress={() => handleToggle(m)}
                disabled={actionId === m.id}
                style={[
                  s.actionBtn,
                  { borderColor: m.status === "active" ? "#FDBA74" : "#86EFAC" },
                ]}
              >
                {m.status === "active" ? (
                  <BlockIcon color="#EA580C" />
                ) : (
                  <CheckIcon color="#16A34A" />
                )}
              </Pressable>
            )}
            {m.status !== "revoked" && (
              <Pressable
                onPress={() => handleRevoke(m.id)}
                disabled={actionId === m.id}
                style={[s.actionBtn, { borderColor: "#FCA5A5" }]}
              >
                <XIcon color={colors.danger} size={14} />
              </Pressable>
            )}
          </View>
        ))
      )}

      <Modal
        visible={addOpen}
        transparent
        animationType="fade"
        onRequestClose={() => !adding && setAddOpen(false)}
      >
        <Pressable style={s.modalOverlay} onPress={() => !adding && setAddOpen(false)}>
          <Pressable
            style={[s.modalSheet, { backgroundColor: colors.surfaceElevated }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={s.modalHeader}>
              <Text style={[s.cardTitle, { color: colors.text }]}>Add a team member</Text>
              <Pressable onPress={() => setAddOpen(false)} disabled={adding} hitSlop={8}>
                <XIcon color={colors.textMuted} size={18} />
              </Pressable>
            </View>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Full name"
              placeholderTextColor={colors.textMuted}
              editable={!adding}
              autoFocus
              style={[s.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }]}
            />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email address"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              editable={!adding}
              onSubmitEditing={handleAdd}
              style={[s.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface, marginTop: 10 }]}
            />

            {error ? (
              <Text style={[s.hintText, { color: colors.danger, marginTop: 8 }]}>{error}</Text>
            ) : null}

            <Pressable
              onPress={handleAdd}
              disabled={adding}
              style={[s.addBtn, { backgroundColor: colors.secondary, opacity: adding ? 0.7 : 1 }]}
            >
              {adding ? (
                <ActivityIndicator size="small" color={colors.secondaryText} />
              ) : (
                <>
                  <UserPlusIcon color={colors.secondaryText} size={16} />
                  <Text style={[s.addBtnText, { color: colors.secondaryText }]}>Send Invite</Text>
                </>
              )}
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  cardHeaderTitle: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardHeaderActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 13, fontWeight: "800" },
  countBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  countText: { fontSize: 11, fontWeight: "700" },
  addIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  hintText: { fontSize: 11, fontWeight: "600" },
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
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  memberName: { fontSize: 13, fontWeight: "700" },
  memberEmail: { fontSize: 11, marginTop: 2 },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10.5, fontWeight: "700" },

  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalSheet: { width: "100%", maxWidth: 340, borderRadius: 18, padding: 18 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
});
