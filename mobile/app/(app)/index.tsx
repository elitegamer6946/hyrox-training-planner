import { useCallback, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useFocusEffect, router } from "expo-router";
import { format } from "date-fns";
import { api } from "@/api";
import { useAuth } from "@/auth";
import { AppScreen } from "@/components/design/AppScreen";
import {
  AthleteHeader,
  HyroxScoreCard,
  CTA,
  Surface,
  Metric,
  FadeSlideIn,
  SkeletonHome,
  AppText,
  WorkoutTasks,
} from "@/components/design";
import { spacing } from "@/design-system/tokens";
import { computeAthleteMetrics, formatCountdown } from "@/lib/metrics";

export default function HomeScreen() {
  const { user } = useAuth();
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getDashboard>> | null>(null);
  const [workouts, setWorkouts] = useState<Awaited<ReturnType<typeof api.getWorkouts>>["workouts"]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      Promise.all([api.getDashboard(), api.getWorkouts()])
        .then(([dash, w]) => {
          if (dash.needsOnboarding) {
            router.replace("/(app)/onboarding");
            return;
          }
          setData(dash);
          setWorkouts(w.workouts);
        })
        .finally(() => setLoading(false));
    }, [])
  );

  if (loading || !data || data.needsOnboarding) {
    return (
      <AppScreen>
        <SkeletonHome />
      </AppScreen>
    );
  }

  const metrics = computeAthleteMetrics({
    workouts,
    completionRate: data.stats?.completionRate ?? 0,
    fitnessLevel: data.profile?.fitnessLevel ?? "intermediate",
    daysToRace: data.plan?.daysToRace ?? 90,
  });

  const session = data.todaysWorkout ?? data.upcoming?.[0] ?? null;
  const isToday = !!data.todaysWorkout;
  const countdown = data.plan?.raceDate ? formatCountdown(data.plan.raceDate) : null;

  const scoreFooter = countdown
    ? `${countdown.value} ${countdown.unit.toLowerCase()} to race · ${metrics.readiness}% ready`
    : undefined;

  return (
    <AppScreen scroll>
      <AthleteHeader
        name={user?.name ?? "Athlete"}
        onProfilePress={() => router.push("/(app)/profile")}
        onCoachPress={() => router.push("/(app)/coach")}
      />

      <HyroxScoreCard score={metrics.hyroxScore} division={metrics.division.label} footer={scoreFooter} />

      <FadeSlideIn delay={80} style={styles.section}>
        <AppText variant="headline" style={styles.sectionTitle}>
          {isToday ? "Today's session" : session ? "Next session" : "Rest day"}
        </AppText>

        {session ? (
          <Surface variant="elevated">
            <AppText variant="title" style={styles.workoutTitle}>
              {session.title}
            </AppText>
            <View style={styles.workoutMeta}>
              <Metric label="Duration" value={session.estimatedMinutes} unit="min" size="small" accent="primary" />
              <Metric label="Intensity" value={session.intensity} size="small" />
            </View>

            {!isToday && (
              <AppText variant="caption" muted style={styles.scheduled}>
                Scheduled {format(new Date(session.scheduledDate), "EEEE, MMM d")}
              </AppText>
            )}

            <AppText variant="label" muted style={styles.tasksLabel}>
              Your tasks
            </AppText>
            <WorkoutTasks exercises={session.exercises} max={4} />

            <View style={styles.cta}>
              <CTA
                label="Start training"
                fullWidth
                onPress={() => router.push(`/(app)/train/${session.id}`)}
              />
            </View>
          </Surface>
        ) : (
          <Surface>
            <AppText variant="body" muted>
              No session scheduled today. Check the Train tab for your program, or take a full rest day.
            </AppText>
          </Surface>
        )}
      </FadeSlideIn>

      <FadeSlideIn delay={140}>
        <CTA
          label="View full program"
          variant="ghost"
          fullWidth
          onPress={() => router.push("/(app)/workouts")}
        />
      </FadeSlideIn>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.section },
  sectionTitle: { marginBottom: spacing.lg },
  workoutTitle: { marginBottom: spacing.md },
  workoutMeta: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xxxl, marginBottom: spacing.lg },
  scheduled: { marginBottom: spacing.lg },
  tasksLabel: { marginBottom: spacing.md, marginTop: spacing.sm },
  cta: { marginTop: spacing.xl },
});
