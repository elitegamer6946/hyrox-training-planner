import { useCallback, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import { api } from "@/api";
import { AppScreen } from "@/components/design/AppScreen";
import {
  AnalyticsChart,
  PerformanceCard,
  Metric,
  FadeSlideIn,
  SkeletonHome,
  Surface,
  AppText,
} from "@/components/design";
import { colors, spacing } from "@/design-system/tokens";
import { computeAthleteMetrics } from "@/lib/metrics";
import { buildWeeklyVolumeFromProgress } from "@/lib/workout-utils";

export default function AnalyticsScreen() {
  const [progress, setProgress] = useState<Awaited<ReturnType<typeof api.getProgress>> | null>(null);
  const [workouts, setWorkouts] = useState<Awaited<ReturnType<typeof api.getWorkouts>>["workouts"]>([]);
  const [dash, setDash] = useState<Awaited<ReturnType<typeof api.getDashboard>> | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      Promise.all([api.getProgress(), api.getWorkouts(), api.getDashboard()])
        .then(([p, w, d]) => {
          setProgress(p);
          setWorkouts(w.workouts);
          setDash(d);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [])
  );

  if (loading) {
    return (
      <AppScreen>
        <SkeletonHome />
      </AppScreen>
    );
  }

  const metrics = computeAthleteMetrics({
    workouts,
    completionRate: dash?.stats?.completionRate ?? progress?.weeklyProgress?.[0]?.rate ?? 0,
    fitnessLevel: dash?.profile?.fitnessLevel ?? "intermediate",
    daysToRace: dash?.plan?.daysToRace ?? 90,
    avgRating: progress?.avgRating ? parseFloat(progress.avgRating) : null,
  });

  const volumeData = buildWeeklyVolumeFromProgress(progress?.weeklyProgress ?? [], 6);

  return (
    <AppScreen scroll>
      <AppText variant="title">Analytics</AppText>
      <AppText variant="caption" muted style={styles.pageSub}>
        {progress?.totalCompleted ?? 0} sessions completed
      </AppText>

      <View style={styles.grid}>
        <PerformanceCard label="Running" value={metrics.runningScore} unit="idx" accent={colors.secondary} />
        <PerformanceCard label="Strength" value={metrics.strengthScore} unit="idx" accent={colors.primary} />
        <PerformanceCard label="Endurance" value={metrics.enduranceScore} unit="idx" accent={colors.warning} />
        <PerformanceCard label="Recovery" value={metrics.recoveryScore} unit="%" accent={colors.success} />
      </View>

      <FadeSlideIn delay={120} style={styles.section}>
        <AnalyticsChart
          title="Sessions completed per week"
          data={volumeData}
          type="bar"
          unit="sessions"
          delay={50}
          maxPoints={6}
        />
      </FadeSlideIn>

      <FadeSlideIn delay={200}>
        <Surface variant="accent" style={styles.prediction}>
          <AppText variant="label" color={colors.primary}>
            Race prediction
          </AppText>
          <Metric label="Projected finish" value={metrics.racePrediction} size="large" accent="primary" />
        </Surface>
      </FadeSlideIn>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  pageSub: { marginBottom: spacing.xxl, marginTop: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, marginBottom: spacing.section },
  section: { marginBottom: spacing.section },
  prediction: { gap: spacing.sm },
});
