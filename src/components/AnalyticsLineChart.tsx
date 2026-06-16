import { useTheme } from "@/theme";
import { useMemo, useRef, useEffect, useState } from "react";
import {
  Animated,
  InteractionManager,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";

export type ChartPoint = { label: string; value: number };

const PADDING_Y = 10;
const ANIM_DURATION = 650;

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
}

function computePoints(
  values: number[],
  width: number,
  height: number,
): { x: number; y: number }[] {
  const n = values.length;
  if (!n || width === 0) return [];
  let max = 1;
  for (const v of values) if (v > max) max = v;
  const drawH = height - 2 * PADDING_Y;
  return values.map((v, i) => ({
    x: n > 1 ? (i / (n - 1)) * width : width / 2,
    y: PADDING_Y + drawH * (1 - v / max),
  }));
}

function buildCurvePath(pts: { x: number; y: number }[]): string {
  if (!pts.length) return "";
  const first = pts[0]!;
  if (pts.length === 1) return `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  let d = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i > 0 ? i - 1 : 0]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2 < pts.length ? i + 2 : pts.length - 1]!;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)},${cp2x.toFixed(1)} ${cp2y.toFixed(1)},${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function AnalyticsLineChart({
  data,
  color,
  height = 160,
  animKey = 0,
}: {
  data: ChartPoint[];
  color: string;
  height?: number;
  /**
   * Increment this from useFocusEffect in the parent to trigger the
   * grow-from-bottom animation each time the screen comes into focus.
   * 0 = not yet ready (do not animate).
   */
  animKey?: number;
}) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  // scaleY 0→1 grows the chart up from the bottom.
  // useNativeDriver: true runs entirely on the UI thread.
  const scaleAnim = useRef(new Animated.Value(0)).current;

  // InteractionManager task handle — lets us cancel if deps change before firing.
  const taskRef = useRef<{ cancel: () => void } | null>(null);

  // translateY keeps the bottom edge pinned while scaleY expands the chart.
  //   scaleY=0 → translateY=height/2  (zero-height "line" sits at the very bottom)
  //   scaleY=1 → translateY=0         (chart fills its full height)
  const translateY = useMemo(
    () =>
      scaleAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [height / 2, 0],
      }),
    [height, scaleAnim],
  );

  const onLayout = (e: LayoutChangeEvent) =>
    setWidth(e.nativeEvent.layout.width);

  useEffect(() => {
    // Not ready: either layout hasn't happened yet, or the parent hasn't
    // triggered the first animation (animKey stays 0 until useFocusEffect fires).
    if (width === 0 || animKey === 0) return;

    // Cancel any in-flight task from a previous run (covers Strict Mode
    // double-invocation, rapid value changes, and orientation changes).
    if (taskRef.current !== null) {
      taskRef.current.cancel();
      taskRef.current = null;
    }

    // Wait for all pending navigation / gesture interactions to settle.
    // For screen-focus events this waits for the tab-open animation to finish.
    // For value changes (no active interactions) the callback fires on the next
    // event-loop tick — still fast, but guaranteed to be after the React commit.
    taskRef.current = InteractionManager.runAfterInteractions(() => {
      taskRef.current = null;

      // Reset to the "collapsed" state, then animate to full height.
      // Resetting inside the callback (not before) means the old chart
      // stays visible during any navigation transition rather than
      // disappearing mid-slide.
      scaleAnim.stopAnimation();
      scaleAnim.setValue(0);

      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: ANIM_DURATION,
        useNativeDriver: true,
      }).start();
    });

    return () => {
      // On cleanup (Strict Mode unmount, dep change, or true unmount)
      // cancel the pending task so we never animate a stale snapshot.
      if (taskRef.current !== null) {
        taskRef.current.cancel();
        taskRef.current = null;
      }
    };
    // data is intentionally in deps: when the user switches
    // Total Chat ↔ Total Visitors or This Year ↔ Last Year, re-animate.
  }, [animKey, data, width, scaleAnim]);

  const pts = useMemo(
    () => computePoints(data.map((d) => d.value), width, height),
    [data, width, height],
  );

  const linePath = buildCurvePath(pts);
  const firstPt = pts[0];
  const lastPt = pts[pts.length - 1];
  const areaPath =
    firstPt && lastPt
      ? `${linePath} L ${lastPt.x.toFixed(1)} ${height} L ${firstPt.x.toFixed(1)} ${height} Z`
      : "";

  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <View>
      <Text style={[s.maxLabel, { color: colors.textMuted }]}>{fmt(max)}</Text>
      <View style={{ height, overflow: "hidden" }} onLayout={onLayout}>
        {width > 0 && pts.length > 0 && (
          <Animated.View
            style={[
              StyleSheet.absoluteFillObject,
              { transform: [{ scaleY: scaleAnim }, { translateY }] },
            ]}
          >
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
              <Path
                d={linePath}
                stroke={color}
                strokeWidth={2.5}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {lastPt && (
                <Circle cx={lastPt.x} cy={lastPt.y} r={4} fill={color} />
              )}
            </Svg>
          </Animated.View>
        )}
      </View>
      <View style={s.labels}>
        {data.map((d, i) => (
          <Text
            key={i}
            style={[s.labelText, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {i % 2 === 0 ? d.label : ""}
          </Text>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  maxLabel: { fontSize: 11, fontWeight: "600", marginBottom: 4 },
  labels: { flexDirection: "row", marginTop: 6 },
  labelText: { fontSize: 9, flex: 1, textAlign: "center" },
});
