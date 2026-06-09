import { View, StyleSheet } from "react-native";
import { colors, radius, divisions, layout } from "@/design-system/tokens";
import { AppText } from "./AppText";

interface DivisionProgressProps {
  currentLabel: string;
  nextLabel: string | null;
  progress: number;
  score: number;
}

export function DivisionProgress({ currentLabel, nextLabel, progress, score }: DivisionProgressProps) {
  return (
    <View style={styles.wrap}>
      <AppText variant="headline" style={styles.title}>
        Division progression
      </AppText>
      <View style={styles.track}>
        {divisions.map((d, i) => {
          const active = d.label === currentLabel;
          const passed = score >= d.minScore;
          return (
            <View key={d.id} style={styles.step}>
              <View
                style={[
                  styles.dot,
                  passed && styles.dotPassed,
                  active && { backgroundColor: d.color, borderColor: d.color },
                ]}
              />
              {i < divisions.length - 1 && (
                <View style={[styles.line, passed && { backgroundColor: colors.primary }]} />
              )}
            </View>
          );
        })}
      </View>
      {nextLabel && (
        <View style={styles.next}>
          <AppText variant="caption" muted>
            Next: {nextLabel}
          </AppText>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${progress}%` }]} />
          </View>
          <AppText variant="caption" color={colors.primary} style={styles.pct}>
            {Math.round(progress)}%
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: layout.cardPadding,
  },
  title: { marginBottom: 20 },
  track: { flexDirection: "row", alignItems: "center" },
  step: { flexDirection: "row", alignItems: "center", flex: 1 },
  dot: {
    width: 12,
    height: 12,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
  },
  dotPassed: { backgroundColor: colors.textMuted, borderColor: colors.textMuted },
  line: { flex: 1, height: 2, backgroundColor: colors.border, marginHorizontal: 2 },
  next: { marginTop: 20, gap: 8 },
  bar: { height: 6, backgroundColor: colors.surfaceElevated, borderRadius: radius.full, overflow: "hidden" },
  barFill: { height: "100%", backgroundColor: colors.primary, borderRadius: radius.full },
  pct: { textAlign: "right" },
});
