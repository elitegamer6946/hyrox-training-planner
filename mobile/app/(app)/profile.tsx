import { useCallback, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useFocusEffect, router } from "expo-router";
import { api } from "@/api";
import { useAuth } from "@/auth";
import { AppScreen } from "@/components/design/AppScreen";
import { CTA, PerformanceCard, Surface, AppText } from "@/components/design";
import { colors, spacing, radius } from "@/design-system/tokens";
import { computeAthleteMetrics } from "@/lib/metrics";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <AppText variant="bodyMedium">{value}</AppText>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [workouts, setWorkouts] = useState<Awaited<ReturnType<typeof api.getWorkouts>>["workouts"]>([]);
  const [dash, setDash] = useState<Awaited<ReturnType<typeof api.getDashboard>> | null>(null);

  useFocusEffect(
    useCallback(() => {
      Promise.all([api.getWorkouts(), api.getDashboard()]).then(([w, d]) => {
        setWorkouts(w.workouts);
        setDash(d);
      });
    }, [])
  );

  const metrics = computeAthleteMetrics({
    workouts,
    completionRate: dash?.stats?.completionRate ?? 0,
    fitnessLevel: dash?.profile?.fitnessLevel ?? "intermediate",
    daysToRace: dash?.plan?.daysToRace ?? 90,
  });

  const fitnessLevel = dash?.profile?.fitnessLevel ?? "—";
  const phase = dash?.plan?.phase ?? "—";

  return (
    <AppScreen scroll>
      <Surface style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.avatar}>
            <AppText variant="headline" color={colors.primary}>
              {(user?.name ?? "A").charAt(0).toUpperCase()}
            </AppText>
          </View>
          <View style={styles.heroText}>
            <AppText variant="title">{user?.name ?? "Athlete"}</AppText>
            <View style={styles.badge}>
              <AppText variant="label" color={colors.primary}>
                {metrics.division.label}
              </AppText>
            </View>
          </View>
        </View>

        <AppText variant="label" muted style={styles.scoreLabel}>
          Hyrox score
        </AppText>
        <AppText variant="display" style={styles.score}>
          {metrics.hyroxScore}
        </AppText>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <AppText variant="caption" muted>
              Best time
            </AppText>
            <AppText variant="metricSm">{metrics.racePrediction}</AppText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <AppText variant="caption" muted>
              Completion
            </AppText>
            <AppText variant="metricSm">{dash?.stats?.completionRate ?? 0}%</AppText>
          </View>
        </View>
      </Surface>

      <AppText variant="headline" style={styles.sectionTitle}>
        Performance index
      </AppText>
      <View style={styles.grid}>
        <PerformanceCard label="Running" value={metrics.runningScore} unit="idx" accent={colors.secondary} />
        <PerformanceCard label="Strength" value={metrics.strengthScore} unit="idx" accent={colors.primary} />
        <PerformanceCard label="Endurance" value={metrics.enduranceScore} unit="idx" accent={colors.warning} />
        <PerformanceCard label="Consistency" value={metrics.consistencyScore} unit="%" accent={colors.success} />
      </View>

      <Surface style={styles.info}>
        <AppText variant="headline" style={styles.infoTitle}>
          Athlete profile
        </AppText>
        <InfoRow label="Level" value={fitnessLevel.charAt(0).toUpperCase() + fitnessLevel.slice(1)} />
        <InfoRow label="Phase" value={phase.charAt(0).toUpperCase() + phase.slice(1)} />
        <InfoRow label="Email" value={user?.email ?? "—"} />
      </Surface>

      <View style={styles.actions}>
        <CTA label="AI Coach" variant="secondary" fullWidth onPress={() => router.push("/(app)/coach")} />
        <CTA
          label="Sign out"
          variant="ghost"
          fullWidth
          onPress={() => logout().then(() => router.replace("/(auth)/welcome"))}
        />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: { marginBottom: spacing.section },
  heroTop: { flexDirection: "row", alignItems: "center", gap: spacing.lg, marginBottom: spacing.xxl },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  heroText: { flex: 1, gap: 8 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  scoreLabel: { marginBottom: 4 },
  score: { fontSize: 48, lineHeight: 52 },
  statsRow: {
    flexDirection: "row",
    marginTop: spacing.xxl,
    paddingTop: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stat: { flex: 1, gap: 6 },
  statDivider: { width: 1, backgroundColor: colors.border, marginHorizontal: spacing.lg },
  sectionTitle: { marginBottom: spacing.lg },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, marginBottom: spacing.section },
  info: { marginBottom: spacing.section, gap: spacing.lg },
  infoTitle: { marginBottom: spacing.sm },
  infoRow: { gap: 4 },
  actions: { gap: spacing.md },
});
