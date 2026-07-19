import { useTheme } from "@/theme";
import { StyleSheet, View } from "react-native";
import { SkeletonBlock } from "@/components/Skeleton";

// A rough, evenly-spaced sparkline silhouette — just enough shape to read as
// "a chart is coming" without pretending to preview real data.
const BAR_HEIGHTS = [0.35, 0.55, 0.4, 0.7, 0.5, 0.85, 0.6, 0.95, 0.75, 1, 0.8, 0.9];

/** Mirrors AnalyticsLineChart's layout (max label → chart area → x-axis labels) so the loading state previews the same shape instead of a flat block. */
export function ChartSkeleton({ height = 160 }: { height?: number }) {
  const { colors } = useTheme();

  return (
    <View>
      <SkeletonBlock style={{ width: 36, height: 11, marginBottom: 8 }} />

      <View style={[s.area, { height }]}>
        {/* Gridlines, matching the real chart's 25/50/75% dashed lines */}
        {[0.25, 0.5, 0.75].map((f) => (
          <View
            key={f}
            style={[s.gridline, { top: height * f, backgroundColor: colors.border }]}
          />
        ))}

        {/* Sparkline silhouette */}
        <View style={s.bars}>
          {BAR_HEIGHTS.map((h, i) => (
            <SkeletonBlock
              key={i}
              style={{ flex: 1, height: `${h * 100}%`, marginHorizontal: 2 }}
            />
          ))}
        </View>
      </View>

      <View style={s.labels}>
        {BAR_HEIGHTS.map((_, i) => (
          <SkeletonBlock key={i} style={{ flex: 1, height: 9, marginHorizontal: 2 }} />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  area: { overflow: "hidden", justifyContent: "flex-end" },
  gridline: { position: "absolute", left: 0, right: 0, height: 1, opacity: 0.6 },
  bars: { flexDirection: "row", alignItems: "flex-end", height: "70%" },
  labels: { flexDirection: "row", marginTop: 6 },
});
