import { useAuth } from "@/store/AuthContext";
import { useTheme } from "@/theme";
import {
  fillMissingInfo,
  getKnowledgeStatus,
  getMissingInfo,
  trainKnowledgeBase,
} from "@/lib/knowledgeBase";
import { getUserProfile } from "@/lib/userProfile";
import { SkeletonBlock } from "@/components/Skeleton";
import { ReactNode, useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { COMPANY_TYPE_OPTIONS } from "@/constants/companyTypes";
import Animated from "react-native-reanimated";
import {
  AnimatedModal,
  itemEntering,
  listLayout,
  PressableScale,
  rowEntering,
  rowExiting,
  sectionEntering,
} from "@/components/motion";
import {
  BuildingIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  FileIcon,
  GlobeIcon,
  RefreshIcon,
  SparkleIcon,
} from "./icons";
import { CompanyProfile, MissingInfoItem, TrainStatus } from "./types";

function formatCompanyType(value: string): string {
  return (
    COMPANY_TYPE_OPTIONS.find((option) => option.value === value)?.label ??
    value
  );
}

function formatDate(value: string | null): string {
  if (!value) return "Not available";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "Not available";
  return dt.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function scoreTone(score: number): { bg: string; text: string; label: string } {
  if (score >= 75)
    return { bg: "#DCFCE7", text: "#16A34A", label: "Excellent" };
  if (score >= 45) return { bg: "#FEF3C7", text: "#D97706", label: "Good" };
  return { bg: "#FEE2E2", text: "#DC2626", label: "Needs work" };
}

export function TrainAiView() {
  const { colors } = useTheme();
  const { user, accessToken } = useAuth();
  const companyId = user?.id ?? null;

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<TrainStatus | null>(null);
  const [missingInfo, setMissingInfo] = useState<MissingInfoItem[]>([]);
  const [form, setForm] = useState<CompanyProfile>({
    companyName: "",
    companyType: "other",
    websiteUrl: "",
  });
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [savingMissing, setSavingMissing] = useState(false);
  const [training, setTraining] = useState(false);
  const [trainError, setTrainError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!companyId || !accessToken) return;
    const [profileRes, statusRes, missingRes] = await Promise.all([
      getUserProfile(accessToken),
      getKnowledgeStatus(accessToken, companyId),
      getMissingInfo(accessToken, companyId),
    ]);
    if (profileRes.ok) {
      setForm({
        companyName: profileRes.data.companyName || "",
        companyType: profileRes.data.companyType || "other",
        websiteUrl: profileRes.data.website || "",
      });
    }
    if (statusRes.ok) setStatus(statusRes.data);
    if (missingRes.ok) setMissingInfo(missingRes.data.missing_info);
  }, [companyId, accessToken]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchAll();
      setLoading(false);
    })();
  }, [fetchAll]);

  const isTrained = status?.is_trained ?? false;
  const updatesLeft = status ? status.update_limit - status.update_count : null;
  const tone = scoreTone(status?.quality_score ?? 0);
  const filledItems = missingInfo.filter(
    (item) => (overrides[item.key] ?? "").trim().length > 0,
  );
  const trainingDisabled =
    training || !form.companyName.trim() || !form.websiteUrl.trim();

  const handleTrain = async () => {
    if (!companyId || !accessToken) return;
    setTrainError(null);

    if (!form.companyName.trim()) {
      setTrainError("Company name is required.");
      return;
    }
    if (!form.websiteUrl.trim()) {
      setTrainError("Website URL is required.");
      return;
    }
    try {
      new URL(form.websiteUrl.trim());
    } catch {
      setTrainError("Please enter a valid website URL, e.g. https://example.com.");
      return;
    }
    if (isTrained && updatesLeft !== null && updatesLeft <= 0) {
      Alert.alert(
        "Limit reached",
        "You've used all retraining runs for this plan.",
      );
      return;
    }

    setTraining(true);
    const res = await trainKnowledgeBase(
      accessToken,
      companyId,
      form.websiteUrl.trim(),
      form.companyName.trim(),
      form.companyType || "other",
    );
    setTraining(false);

    if (!res.ok) {
      setTrainError(res.message);
      return;
    }

    setMissingInfo(res.data.missing_info ?? []);
    const statusRes = await getKnowledgeStatus(accessToken, companyId);
    if (statusRes.ok) setStatus(statusRes.data);

    Alert.alert(
      isTrained ? "Retraining complete" : "Training complete",
      "Your knowledge base has been updated.",
    );
  };

  const handleConfirmMissing = async () => {
    if (!companyId || !accessToken || filledItems.length === 0) return;
    setSavingMissing(true);
    const payload = filledItems.map((item) => ({
      key: item.key,
      label: item.label,
      content: (overrides[item.key] ?? "").trim(),
    }));
    const res = await fillMissingInfo(accessToken, companyId, payload);
    setSavingMissing(false);

    if (!res.ok) {
      Alert.alert("Failed to save", res.message);
      return;
    }
    setMissingInfo(res.data.remaining_missing ?? []);
    setOverrides({});
    Alert.alert(
      "Saved",
      res.data.message ||
        `${filledItems.length} detail${filledItems.length === 1 ? "" : "s"} added to your knowledge base.`,
    );
  };

  const stats = status
    ? [
        {
          title: "Facts Stored",
          value: status.entries_stored,
          subtitle: "Knowledge entries saved",
          Icon: FileIcon,
          tint: colors.primaryLight,
          iconColor: colors.primary,
        },
        {
          title: "Pages Crawled",
          value: status.pages_crawled,
          subtitle: "Website pages processed",
          Icon: GlobeIcon,
          tint: "#DCFCE7",
          iconColor: "#16A34A",
        },
        {
          title: "Runs Left",
          value: `${updatesLeft ?? 0}/${status.update_limit}`,
          subtitle: "Retraining runs available",
          Icon: RefreshIcon,
          tint: "#F3E8FF",
          iconColor: "#9333EA",
        },
        {
          title: "Last Updated",
          value: formatDate(status.last_updated),
          subtitle: "Most recent training run",
          Icon: ClockIcon,
          tint: "#FFEDD5",
          iconColor: "#EA580C",
        },
      ]
    : [];

  if (loading) {
    return (
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[s.headerTitle, { color: colors.text }]}>Train AI</Text>
            <Text style={[s.headerSubtitle, { color: colors.textMuted }]}>
              Keep your chatbot's knowledge base up to date
            </Text>
          </View>
        </View>
        <SkeletonBlock style={{ width: 130, height: 26, borderRadius: 999, marginBottom: 16 }} />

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

        <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <SkeletonBlock style={{ width: 160, height: 16, marginBottom: 8 }} />
          <SkeletonBlock style={{ width: "90%", height: 12, marginBottom: 4 }} />
          <SkeletonBlock style={{ width: "60%", height: 12, marginBottom: 14 }} />
          <View style={s.progressRow}>
            <SkeletonBlock style={{ width: 90, height: 12 }} />
            <SkeletonBlock style={{ width: 40, height: 12 }} />
          </View>
          <SkeletonBlock style={{ width: "100%", height: 8, borderRadius: 4, marginBottom: 14 }} />
          <View style={{ flexDirection: "row", gap: 8 }}>
            <SkeletonBlock style={{ width: 70, height: 22, borderRadius: 999 }} />
            <SkeletonBlock style={{ width: 90, height: 22, borderRadius: 999 }} />
            <SkeletonBlock style={{ width: 60, height: 22, borderRadius: 999 }} />
          </View>
        </View>

        <View style={[s.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <SkeletonBlock style={{ width: 150, height: 16, marginBottom: 12 }} />
          {Array.from({ length: 3 }).map((_, i) => (
            <View key={i} style={s.detailRow}>
              <SkeletonBlock style={{ width: 18, height: 18, borderRadius: 4 }} />
              <SkeletonBlock style={{ width: 60, height: 12 }} />
              <View style={{ flex: 1 }} />
              <SkeletonBlock style={{ width: 110, height: 12 }} />
            </View>
          ))}
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={s.scroll}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={sectionEntering(0)} style={s.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[s.headerTitle, { color: colors.text }]}>Train AI</Text>
          <Text style={[s.headerSubtitle, { color: colors.textMuted }]}>
            Keep your chatbot's knowledge base up to date
          </Text>
        </View>
      </Animated.View>

      {!isTrained ? (
        // ── Not yet trained — core "start training" form ──
        <Animated.View
          entering={sectionEntering(1)}
          layout={listLayout}
          style={[
            s.card,
            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
          ]}
        >
          <Text style={[s.cardTitle, { color: colors.text }]}>
            Train your knowledge base
          </Text>
          <Text style={[s.cardDescription, { color: colors.textMuted }]}>
            Your AI hasn't been trained yet. Enter your details below to build
            it from your company website.
          </Text>

          <View style={s.missingField}>
            <Text style={[s.inputLabel, { color: colors.textMuted }]}>
              Company name
            </Text>
            <TextInput
              value={form.companyName}
              onChangeText={(text) => setForm((prev) => ({ ...prev, companyName: text }))}
              placeholder="Your company name"
              placeholderTextColor={colors.textMuted}
              editable={!training}
              style={[
                s.formInput,
                { borderColor: colors.border, backgroundColor: colors.background, color: colors.text },
              ]}
            />
          </View>

          <View style={s.missingField}>
            <Text style={[s.inputLabel, { color: colors.textMuted }]}>
              Company type
            </Text>
            <PressableScale
              scaleTo={0.98}
              onPress={() => setTypeMenuOpen(true)}
              disabled={training}
              style={[
                s.formInput,
                s.dropdownField,
                { borderColor: colors.border, backgroundColor: colors.background },
              ]}
            >
              <Text style={{ color: colors.text, fontSize: 14 }}>
                {formatCompanyType(form.companyType)}
              </Text>
              <ChevronDownIcon color={colors.textMuted} />
            </PressableScale>
          </View>

          <View style={s.missingField}>
            <Text style={[s.inputLabel, { color: colors.textMuted }]}>
              Company website
            </Text>
            <TextInput
              value={form.websiteUrl}
              onChangeText={(text) => setForm((prev) => ({ ...prev, websiteUrl: text }))}
              placeholder="https://example.com"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              editable={!training}
              style={[
                s.formInput,
                { borderColor: colors.border, backgroundColor: colors.background, color: colors.text },
              ]}
            />
          </View>

          {trainError ? (
            <Animated.View
              entering={rowEntering}
              exiting={rowExiting}
              style={[s.errorBox, { backgroundColor: colors.danger + "15" }]}
            >
              <Text style={[s.errorText, { color: colors.danger }]}>{trainError}</Text>
            </Animated.View>
          ) : null}

          <PressableScale
            scaleTo={0.97}
            onPress={handleTrain}
            disabled={trainingDisabled}
            style={[
              s.retrainBtn,
              { backgroundColor: colors.primary, opacity: trainingDisabled ? 0.6 : 1, marginBottom: 0 },
            ]}
          >
            {training ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Text style={[s.retrainText, { color: colors.primaryText }]}>Start training</Text>
            )}
          </PressableScale>
        </Animated.View>
      ) : (
        <>
          <Animated.View entering={sectionEntering(1)} style={[s.scoreBadge, { backgroundColor: tone.bg }]}>
            <Text style={[s.scoreText, { color: tone.text }]}>
              {(status?.quality_score ?? 0).toFixed(1)} / 100 · {tone.label}
            </Text>
          </Animated.View>

          <View style={s.statsGrid}>
            {stats.map((stat, i) => (
              <Animated.View
                key={stat.title}
                entering={itemEntering(i + 1)}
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
            <Text style={[s.cardTitle, { color: colors.text }]}>
              Knowledge Base Status
            </Text>
            <Text style={[s.cardDescription, { color: colors.textMuted }]}>
              Your AI is trained and ready to answer questions about your business.
            </Text>

            <View style={s.progressRow}>
              <Text style={[s.progressLabel, { color: colors.textMuted }]}>
                Training usage
              </Text>
              <Text style={[s.progressValue, { color: colors.text }]}>
                {status?.update_count ?? 0} / {status?.update_limit ?? 10}
              </Text>
            </View>
            <View style={[s.progressTrack, { backgroundColor: colors.border }]}>
              <View
                style={[
                  s.progressFill,
                  {
                    width: `${Math.min(100, ((status?.update_count ?? 0) / (status?.update_limit ?? 10)) * 100)}%`,
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            </View>

            {status?.categories && status.categories.length > 0 && (
              <View style={s.categoryRow}>
                {status.categories.map((category) => (
                  <View
                    key={category}
                    style={[s.categoryPill, { backgroundColor: colors.surface }]}
                  >
                    <Text style={[s.categoryText, { color: colors.textMuted }]}>
                      {category}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </Animated.View>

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
            <Text style={[s.cardTitle, { color: colors.text }]}>
              Company Information
            </Text>
            <DetailRow
              icon={<BuildingIcon color={colors.textMuted} />}
              label="Company"
              value={form.companyName || "Not set"}
              colors={colors}
            />
            <DetailRow
              icon={<GlobeIcon color={colors.textMuted} />}
              label="Website"
              value={form.websiteUrl || "Not set"}
              colors={colors}
            />
            <DetailRow
              icon={<SparkleIcon color={colors.textMuted} />}
              label="Type"
              value={formatCompanyType(form.companyType)}
              colors={colors}
              last
            />
          </Animated.View>
        </>
      )}

      {missingInfo.length > 0 && (
        <Animated.View
          entering={sectionEntering(5)}
          exiting={rowExiting}
          layout={listLayout}
          style={[
            s.card,
            { backgroundColor: "#FFFBEB", borderColor: "#FDE68A" },
          ]}
        >
          <View style={s.missingHeader}>
            <Text style={[s.cardTitle, { color: "#92400E" }]}>
              Missing Website Details
            </Text>
            <View style={s.missingBadge}>
              <Text style={s.missingBadgeText}>
                {missingInfo.length} item{missingInfo.length === 1 ? "" : "s"}
              </Text>
            </View>
          </View>
          <Text
            style={[s.cardDescription, { color: "#B45309", marginBottom: 12 }]}
          >
            We couldn't find these details on your website. Add them so your AI
            can answer with better context.
          </Text>
          {missingInfo.map((item) => (
            <View key={item.key} style={s.missingField}>
              <Text style={[s.inputLabel, { color: "#92400E" }]}>
                {item.label}
              </Text>
              <TextInput
                value={overrides[item.key] ?? ""}
                onChangeText={(text) =>
                  setOverrides((prev) => ({ ...prev, [item.key]: text }))
                }
                placeholder={`Enter ${item.label.toLowerCase()}`}
                placeholderTextColor="#D97706"
                editable={!savingMissing}
                style={s.missingInput}
              />
            </View>
          ))}
          <PressableScale
            scaleTo={0.97}
            onPress={handleConfirmMissing}
            disabled={savingMissing || filledItems.length === 0}
            style={[
              s.confirmBtn,
              {
                backgroundColor: filledItems.length > 0 ? "#D97706" : "#FCD34D",
              },
            ]}
          >
            {savingMissing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={s.confirmBtnText}>
                Confirm and save {filledItems.length}/{missingInfo.length}
              </Text>
            )}
          </PressableScale>
        </Animated.View>
      )}

      {isTrained && (
        <>
          <PressableScale
            scaleTo={0.97}
            onPress={handleTrain}
            disabled={training || (updatesLeft !== null && updatesLeft <= 0)}
            style={[
              s.retrainBtn,
              {
                backgroundColor: colors.primary,
                opacity: training || (updatesLeft !== null && updatesLeft <= 0) ? 0.6 : 1,
              },
            ]}
          >
            <RefreshIcon color={colors.primaryText} />
            <Text style={[s.retrainText, { color: colors.primaryText }]}>
              {training ? "Retraining…" : "Retrain Knowledge Base"}
            </Text>
          </PressableScale>
          {updatesLeft !== null && updatesLeft <= 0 && (
            <Text style={[s.limitText, { color: colors.danger }]}>
              Training limit reached. Upgrade your plan to continue retraining.
            </Text>
          )}
        </>
      )}

      <AnimatedModal visible={typeMenuOpen} onClose={() => setTypeMenuOpen(false)}>
        <View style={[s.menuSheet, { backgroundColor: colors.surfaceElevated }]}>
          <Text style={[s.menuTitle, { color: colors.textMuted }]}>
            Company type
          </Text>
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
    </ScrollView>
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
  scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 100 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  headerTitle: { fontSize: 20, fontWeight: "800" },
  headerSubtitle: { fontSize: 12, marginTop: 2 },

  scoreBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 16,
  },
  scoreText: { fontSize: 12, fontWeight: "800" },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 4,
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

  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  cardTitle: { fontSize: 13, fontWeight: "800", marginBottom: 6 },
  cardDescription: { fontSize: 12, lineHeight: 18, marginBottom: 14 },

  formInput: {
    letterSpacing: 0,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
  },
  dropdownField: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  errorBox: { borderRadius: 12, padding: 12, marginBottom: 14 },
  errorText: { fontSize: 12.5, fontWeight: "600", lineHeight: 18 },

  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressLabel: { fontSize: 12 },
  progressValue: { fontSize: 12, fontWeight: "700" },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 14,
  },
  progressFill: { height: "100%", borderRadius: 4 },

  categoryRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoryPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
  },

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
    maxWidth: "60%",
  },

  missingHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  missingBadge: {
    backgroundColor: "#FDE68A",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  missingBadgeText: { fontSize: 11, fontWeight: "800", color: "#92400E" },
  missingField: { marginBottom: 10 },
  inputLabel: { fontSize: 12, fontWeight: "700", marginBottom: 6 },
  missingInput: {
    letterSpacing: 0,
    borderWidth: 1,
    borderColor: "#FDE68A",
    backgroundColor: "#fff",
    color: "#78350F",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  confirmBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  confirmBtnText: { color: "#fff", fontSize: 13, fontWeight: "800" },

  retrainBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 8,
  },
  retrainText: { fontSize: 14, fontWeight: "800" },
  limitText: { fontSize: 12, textAlign: "center", marginBottom: 8 },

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
});
