import { View, StyleSheet } from "react-native";
import Animated, { FadeInRight } from "react-native-reanimated";
import { colors, radius, layout } from "@/design-system/tokens";
import { AppText } from "./AppText";
import { useCountUp } from "./motion";

interface PerformanceCardProps {
  label: string;
  value: string | number;
  unit?: string;
  delta?: string;
  positive?: boolean;
  accent?: string;
  delay?: number;
}

export function PerformanceCard({
  label,
  value,
  unit,
  delta,
  positive,
  accent = colors.secondary,
  delay = 0,
}: PerformanceCardProps) {
  const numeric = typeof value === "number" ? value : parseFloat(String(value));
  const isNumeric = !Number.isNaN(numeric);
  const animated = useCountUp(isNumeric ? numeric : 0, 700 + delay);

  return (
    <Animated.View
      entering={FadeInRight.delay(delay).duration(400).springify().damping(18)}
      style={styles.card}
    >
      <View style={[styles.dot, { backgroundColor: accent }]} />
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <View style={styles.row}>
        <AppText variant="metricSm">{isNumeric ? animated : value}</AppText>
        {unit && (
          <AppText variant="caption" muted style={styles.unit}>
            {unit}
          </AppText>
        )}
      </View>
      {delta && (
        <AppText variant="caption" color={positive ? colors.success : colors.error}>
          {delta}
        </AppText>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: "46%",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: layout.cardPadding - 4,
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    marginBottom: 2,
  },
  row: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  unit: { marginBottom: 2 },
});
