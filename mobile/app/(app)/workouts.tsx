import { useCallback, useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { useFocusEffect, router } from "expo-router";
import { format } from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import { api, Workout } from "@/api";
import { AppScreen } from "@/components/design/AppScreen";
import { CTA, Surface, FadeSlideIn, SkeletonHome, AppText, WorkoutTasks } from "@/components/design";
import { colors, spacing, radius } from "@/design-system/tokens";

function WorkoutRow({
  workout,
  featured,
  onPress,
}: {
  workout: Workout;
  featured?: boolean;
  onPress: () => void;
}) {
  const typeLabel = workout.workoutType.replace("_", " ");

  if (featured) {
    return (
      <Surface variant="accent">
        <View style={styles.featuredHeader}>
          <AppText variant="label" color={colors.primary}>
            Next up
          </AppText>
          <View style={styles.badge}>
            <AppText variant="label" color={colors.primary}>
              {typeLabel}
            </AppText>
          </View>
        </View>
        <AppText variant="title" style={styles.featuredTitle}>
          {workout.title}
        </AppText>
        <AppText variant="body" muted style={styles.featuredMeta}>
          Week {workout.weekNumber} · {format(new Date(workout.scheduledDate), "EEEE, MMM d")} · {workout.estimatedMinutes} min · {workout.intensity}
        </AppText>
        <WorkoutTasks exercises={workout.exercises} max={3} />
        <View style={styles.featuredCta}>
          <CTA label="Start training" fullWidth onPress={onPress} />
        </View>
      </Surface>
    );
  }

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
      <Surface padding="md" style={styles.row}>
        <View style={styles.rowContent}>
          <AppText variant="bodyMedium" numberOfLines={1}>
            {workout.title}
          </AppText>
          <AppText variant="caption" muted numberOfLines={1}>
            W{workout.weekNumber} · {format(new Date(workout.scheduledDate), "MMM d")} · {workout.estimatedMinutes} min
          </AppText>
        </View>
        <View style={styles.rowRight}>
          <View style={styles.badgeSmall}>
            <AppText variant="label" muted>
              {typeLabel}
            </AppText>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </View>
      </Surface>
    </TouchableOpacity>
  );
}

export default function WorkoutsScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      api
        .getWorkouts()
        .then((d) => setWorkouts(d.workouts))
        .finally(() => setLoading(false));
    }, [])
  );

  const upcoming = workouts.filter((w) => !w.completed);
  const completed = workouts.filter((w) => w.completed);
  const [next, ...rest] = upcoming;

  return (
    <AppScreen scroll>
      <AppText variant="title">Training</AppText>
      <AppText variant="caption" muted style={styles.pageSub}>
        {workouts.length} sessions scheduled
      </AppText>

      {loading ? (
        <SkeletonHome />
      ) : (
        <>
          {next ? (
            <FadeSlideIn>
              <WorkoutRow workout={next} featured onPress={() => router.push(`/(app)/train/${next.id}`)} />
            </FadeSlideIn>
          ) : (
            <AppText variant="body" muted>
              All sessions complete
            </AppText>
          )}

          {rest.length > 0 && (
            <>
              <AppText variant="headline" style={styles.sectionTitle}>
                Upcoming
              </AppText>
              <View style={styles.list}>
                {rest.map((w, i) => (
                  <FadeSlideIn key={w.id} delay={i * 40}>
                    <WorkoutRow workout={w} onPress={() => router.push(`/(app)/train/${w.id}`)} />
                  </FadeSlideIn>
                ))}
              </View>
            </>
          )}

          {completed.length > 0 && (
            <>
              <AppText variant="headline" style={styles.sectionTitle}>
                Completed
              </AppText>
              <View style={styles.list}>
                {completed.slice(0, 8).map((w, i) => (
                  <FadeSlideIn key={w.id} delay={i * 30}>
                    <Surface padding="md" style={styles.doneRow}>
                      <View style={styles.rowContent}>
                        <AppText variant="bodyMedium" muted>
                          {w.title}
                        </AppText>
                        <AppText variant="caption" muted>
                          {format(new Date(w.scheduledDate), "MMM d")}
                          {w.rating ? ` · Effort ${w.rating}/5` : ""}
                        </AppText>
                      </View>
                      <View style={styles.doneBadge}>
                        <AppText variant="label" color={colors.success}>
                          Done
                        </AppText>
                      </View>
                    </Surface>
                  </FadeSlideIn>
                ))}
              </View>
            </>
          )}
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  pageSub: { marginBottom: spacing.xxl, marginTop: 4 },
  sectionTitle: { marginTop: spacing.section, marginBottom: spacing.lg },
  list: { gap: spacing.sm },
  featuredHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  featuredTitle: { marginBottom: spacing.sm },
  featuredMeta: { marginBottom: spacing.lg, lineHeight: 24 },
  featuredCta: { marginTop: spacing.lg },
  badge: {
    backgroundColor: "rgba(255, 107, 53, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  badgeSmall: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  rowContent: { flex: 1, gap: 4, minWidth: 0 },
  rowRight: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  doneRow: {
    flexDirection: "row",
    alignItems: "center",
    opacity: 0.7,
  },
  doneBadge: {
    backgroundColor: colors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
});
