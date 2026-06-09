import { useEffect, useMemo } from "react";
import { View, StyleSheet, useWindowDimensions, ScrollView } from "react-native";
import Svg, { Polyline, Line, Rect } from "react-native-svg";
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
  Easing,
  FadeIn,
} from "react-native-reanimated";
import { colors, layout, radius } from "@/design-system/tokens";
import { AppText } from "./AppText";

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const BAR_WIDTH = 36;
const BAR_GAP = 10;
const MAX_POINTS = 6;

interface DataPoint {
  label: string;
  value: number;
}

interface AnalyticsChartProps {
  title: string;
  data: DataPoint[];
  type?: "line" | "bar";
  height?: number;
  accent?: string;
  delay?: number;
  maxPoints?: number;
  unit?: string;
}

function AnimatedBar({
  x,
  width,
  targetHeight,
  chartH,
  pad,
  accent,
  delay,
}: {
  x: number;
  width: number;
  targetHeight: number;
  chartH: number;
  pad: number;
  accent: string;
  delay: number;
}) {
  const h = useSharedValue(0);

  useEffect(() => {
    h.value = 0;
    h.value = withDelay(delay, withTiming(targetHeight, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [targetHeight, delay, h]);

  const props = useAnimatedProps(() => ({
    y: pad + chartH - h.value,
    height: h.value,
  }));

  return <AnimatedRect x={x} width={width} fill={accent} opacity={0.9} rx={6} animatedProps={props} />;
}

export function AnalyticsChart({
  title,
  data,
  type = "bar",
  height = 140,
  accent = colors.primary,
  delay = 0,
  maxPoints = MAX_POINTS,
  unit,
}: AnalyticsChartProps) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(screenWidth - layout.screenPadding * 2, layout.maxContentWidth);

  const chartData = useMemo(() => data.slice(-maxPoints), [data, maxPoints]);
  const max = Math.max(...chartData.map((d) => d.value), 1);
  const pad = 12;
  const chartH = height - 56;
  const chartInnerW = chartData.length * (BAR_WIDTH + BAR_GAP) - BAR_GAP;
  const needsScroll = type === "bar" && chartInnerW > cardWidth - layout.cardPadding * 2;
  const svgWidth = needsScroll ? chartInnerW + pad * 2 : cardWidth - layout.cardPadding * 2;

  const points = chartData
    .map((d, i) => {
      const x = pad + (i / Math.max(chartData.length - 1, 1)) * (svgWidth - pad * 2);
      const y = pad + chartH - (d.value / max) * chartH;
      return `${x},${y}`;
    })
    .join(" ");

  const totalCompleted = chartData.reduce((s, d) => s + d.value, 0);

  const chart = (
    <Svg width={svgWidth} height={chartH + pad}>
      {[0, 0.5, 1].map((pct) => (
        <Line
          key={pct}
          x1={pad}
          y1={pad + chartH * (1 - pct)}
          x2={svgWidth - pad}
          y2={pad + chartH * (1 - pct)}
          stroke={colors.border}
          strokeWidth={1}
        />
      ))}

      {type === "line" ? (
        <>
          <Polyline points={points} fill="none" stroke={accent} strokeWidth={2.5} strokeLinecap="round" />
          {chartData.map((d, i) => {
            const x = pad + (i / Math.max(chartData.length - 1, 1)) * (svgWidth - pad * 2);
            const y = pad + chartH - (d.value / max) * chartH;
            return <Rect key={i} x={x - 4} y={y - 4} width={8} height={8} rx={4} fill={accent} />;
          })}
        </>
      ) : (
        chartData.map((d, i) => {
          const x = pad + i * (BAR_WIDTH + BAR_GAP);
          const barH = max > 0 ? (d.value / max) * chartH : 0;
          return (
            <AnimatedBar
              key={`${d.label}-${i}`}
              x={x}
              width={BAR_WIDTH}
              targetHeight={barH}
              chartH={chartH}
              pad={pad}
              accent={accent}
              delay={delay + i * 60}
            />
          );
        })
      )}
    </Svg>
  );

  const labels = (
    <View style={[styles.labels, { width: svgWidth }, type === "line" && styles.labelsLine]}>
      {chartData.map((d, i) => (
        <View
          key={`${d.label}-${i}`}
          style={type === "bar" ? [styles.labelCell, { width: BAR_WIDTH + BAR_GAP }] : styles.labelCellFlex}
        >
          <AppText variant="label" muted numberOfLines={1}>
            {d.label}
          </AppText>
        </View>
      ))}
    </View>
  );

  return (
    <Animated.View entering={FadeIn.delay(delay).duration(400)} style={styles.wrap}>
      <View style={styles.header}>
        <AppText variant="caption" muted>
          {title}
        </AppText>
        {unit && (
          <AppText variant="label" muted>
            {totalCompleted} {unit}
          </AppText>
        )}
      </View>

      {needsScroll ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            {chart}
            {labels}
          </View>
        </ScrollView>
      ) : (
        <View>
          {chart}
          {labels}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: layout.cardPadding,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  labels: {
    flexDirection: "row",
    marginTop: 6,
    paddingLeft: 12,
  },
  labelCell: {
    alignItems: "center",
  },
  labelCellFlex: {
    flex: 1,
    alignItems: "center",
  },
  labelsLine: {
    paddingLeft: 0,
    justifyContent: "space-between",
  },
});
