import { useState } from "react";
import { LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Line, Path, Stop } from "react-native-svg";
import { useTheme } from "@/theme";

export type ChartPoint = { label: string; value: number };

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
}

export function AnalyticsLineChart({
  data,
  color,
  height = 160,
}: {
  data: ChartPoint[];
  color: string;
  height?: number;
}) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const values = data.map((d) => d.value);
  const max = Math.max(1, ...values);
  const n = data.length;

  const points = data.map((d, i) => ({
    x: n > 1 ? (i / (n - 1)) * width : width / 2,
    y: height - (d.value / max) * height,
  }));

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ");

  const firstPoint = points.at(0);
  const lastPoint = points.at(-1);
  const areaPath =
    firstPoint && lastPoint
      ? `${linePath} L ${lastPoint.x.toFixed(2)} ${height} L ${firstPoint.x.toFixed(2)} ${height} Z`
      : "";

  return (
    <View>
      <Text style={[styles.maxLabel, { color: colors.textMuted }]}>{fmt(max)}</Text>
      <View style={{ height }} onLayout={onLayout}>
        {width > 0 && (
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="5%" stopColor={color} stopOpacity={0.18} />
                <Stop offset="95%" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            {[0.25, 0.5, 0.75].map((f) => (
              <Line
                key={f}
                x1={0}
                y1={height * f}
                x2={width}
                y2={height * f}
                stroke={colors.border}
                strokeDasharray="4 4"
              />
            ))}
            <Path d={areaPath} fill="url(#chartFill)" />
            <Path d={linePath} stroke={color} strokeWidth={3} fill="none" />
            {points.map((p, i) => (
              <Circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={i === points.length - 1 ? 4 : 0}
                fill={color}
              />
            ))}
          </Svg>
        )}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <Text
            key={i}
            style={[styles.labelText, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {i % 2 === 0 ? d.label : ""}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  maxLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 4,
  },
  labels: { flexDirection: "row", marginTop: 6 },
  labelText: { fontSize: 9, flex: 1, textAlign: "center" },
});
