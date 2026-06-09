import { View, StyleSheet } from "react-native";
import { colors } from "@/design-system/tokens";
import { AppText } from "./AppText";

interface MetricProps {
  label: string;
  value: string | number;
  unit?: string;
  size?: "hero" | "large" | "medium" | "small";
  accent?: "primary" | "secondary" | "success" | "warning" | "default";
  trend?: number;
  sub?: string;
}

export function Metric({ label, value, unit, size = "medium", accent = "default", trend, sub }: MetricProps) {
  const valueVariant =
    size === "hero" ? "display" : size === "large" || size === "medium" ? "metric" : "metricSm";

  const accentColor =
    accent === "primary"
      ? colors.primary
      : accent === "secondary"
        ? colors.secondary
        : accent === "success"
          ? colors.success
          : accent === "warning"
            ? colors.warning
            : colors.textPrimary;

  return (
    <View style={styles.wrap}>
      <AppText variant="label" muted>
        {label}
      </AppText>
      <View style={styles.row}>
        <AppText variant={valueVariant} color={accentColor} numberOfLines={1}>
          {value}
        </AppText>
        {unit && (
          <AppText variant="caption" muted style={styles.unit}>
            {unit}
          </AppText>
        )}
      </View>
      {trend !== undefined && (
        <AppText variant="caption" color={trend >= 0 ? colors.success : colors.error}>
          {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}% this week
        </AppText>
      )}
      {sub && (
        <AppText variant="caption" muted>
          {sub}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6, minWidth: 0 },
  row: { flexDirection: "row", alignItems: "flex-end", gap: 6, flexWrap: "wrap" },
  unit: { marginBottom: 4 },
});
