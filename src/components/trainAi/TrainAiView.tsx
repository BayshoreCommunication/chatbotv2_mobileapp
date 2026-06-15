import { useTheme } from "@/theme";
import { ReactNode, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  COMPANY_TYPE_OPTIONS,
  DEMO_MISSING_INFO,
  DEMO_PROFILE,
  DEMO_STATUS,
} from "./demoData";
import {
  BuildingIcon,
  ClockIcon,
  FileIcon,
  GlobeIcon,
  RefreshIcon,
  SparkleIcon,
} from "./icons";
import { MissingInfoItem, TrainStatus } from "./types";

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
  const [status, setStatus] = useState<TrainStatus>(DEMO_STATUS);
  const [missingInfo, setMissingInfo] =
    useState<MissingInfoItem[]>(DEMO_MISSING_INFO);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [retraining, setRetraining] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const updatesLeft = status.update_limit - status.update_count;
  const tone = scoreTone(status.quality_score);
  const filledItems = missingInfo.filter(
    (item) => (overrides[item.key] ?? "").trim().length > 0,
  );

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  };

  const handleRetrain = () => {
    if (updatesLeft <= 0) {
      Alert.alert(
        "Limit reached",
        "You've used all retraining runs for this plan.",
      );
      return;
    }
    setRetraining(true);
    setTimeout(() => {
      setStatus((prev) => ({
        ...prev,
        quality_score: Math.min(100, prev.quality_score + 2.5),
        entries_stored: prev.entries_stored + 6,
        pages_crawled: prev.pages_crawled + 1,
        update_count: prev.update_count + 1,
        last_updated: new Date().toISOString(),
      }));
      setRetraining(false);
      Alert.alert(
        "Retraining complete",
        "Your knowledge base has been refreshed.",
      );
    }, 1200);
  };

  const handleConfirmMissing = () => {
    if (filledItems.length === 0) return;
    setMissingInfo((prev) =>
      prev.filter((item) => !(overrides[item.key] ?? "").trim()),
    );
    setOverrides({});
    Alert.alert(
      "Saved",
      `${filledItems.length} detail${filledItems.length === 1 ? "" : "s"} added to your knowledge base.`,
    );
  };

  const stats = [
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
      value: `${updatesLeft}/${status.update_limit}`,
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
  ];

  return (
    <ScrollView
      contentContainerStyle={s.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[s.headerTitle, { color: colors.text }]}>Train AI</Text>
          <Text style={[s.headerSubtitle, { color: colors.textMuted }]}>
            Keep your chatbot's knowledge base up to date
          </Text>
        </View>
      </View>

      <View style={[s.scoreBadge, { backgroundColor: tone.bg }]}>
        <Text style={[s.scoreText, { color: tone.text }]}>
          {status.quality_score.toFixed(1)} / 100 · {tone.label}
        </Text>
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
            {status.update_count} / {status.update_limit}
          </Text>
        </View>
        <View style={[s.progressTrack, { backgroundColor: colors.border }]}>
          <View
            style={[
              s.progressFill,
              {
                width: `${Math.min(100, (status.update_count / status.update_limit) * 100)}%`,
                backgroundColor: colors.primary,
              },
            ]}
          />
        </View>

        {status.categories.length > 0 && (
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
      </View>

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
          Company Information
        </Text>
        <DetailRow
          icon={<BuildingIcon color={colors.textMuted} />}
          label="Company"
          value={DEMO_PROFILE.companyName}
          colors={colors}
        />
        <DetailRow
          icon={<GlobeIcon color={colors.textMuted} />}
          label="Website"
          value={DEMO_PROFILE.websiteUrl}
          colors={colors}
        />
        <DetailRow
          icon={<SparkleIcon color={colors.textMuted} />}
          label="Type"
          value={formatCompanyType(DEMO_PROFILE.companyType)}
          colors={colors}
          last
        />
      </View>

      {missingInfo.length > 0 && (
        <View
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
                style={s.missingInput}
              />
            </View>
          ))}
          <Pressable
            onPress={handleConfirmMissing}
            disabled={filledItems.length === 0}
            style={[
              s.confirmBtn,
              {
                backgroundColor: filledItems.length > 0 ? "#D97706" : "#FCD34D",
              },
            ]}
          >
            <Text style={s.confirmBtnText}>
              Confirm and save {filledItems.length}/{missingInfo.length}
            </Text>
          </Pressable>
        </View>
      )}

      <Pressable
        onPress={handleRetrain}
        disabled={retraining || updatesLeft <= 0}
        style={[
          s.retrainBtn,
          {
            backgroundColor: colors.primary,
            opacity: retraining || updatesLeft <= 0 ? 0.6 : 1,
          },
        ]}
      >
        <RefreshIcon color="#fff" />
        <Text style={s.retrainText}>
          {retraining ? "Retraining…" : "Retrain Knowledge Base"}
        </Text>
      </Pressable>
      {updatesLeft <= 0 && (
        <Text style={[s.limitText, { color: colors.danger }]}>
          Training limit reached. Upgrade your plan to continue retraining.
        </Text>
      )}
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
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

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
  retrainText: { color: "#fff", fontSize: 14, fontWeight: "800" },
  limitText: { fontSize: 12, textAlign: "center", marginBottom: 8 },
});
