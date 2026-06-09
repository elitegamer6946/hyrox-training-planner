import { useCallback, useEffect, useRef, useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useLocalSearchParams, router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  FadeIn,
} from "react-native-reanimated";
import { api, Workout } from "@/api";
import { CTA, AppText, WorkoutTasks, ExerciseSilhouette } from "@/components/design";
import { colors, spacing, radius } from "@/design-system/tokens";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function TrainScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [taskIndex, setTaskIndex] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pulse = useSharedValue(1);
  const timerStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  useFocusEffect(
    useCallback(() => {
      api.getWorkouts().then((d) => {
        const w = d.workouts.find((x) => x.id === id);
        if (w) setWorkout(w);
      });
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }, [id])
  );

  useEffect(() => {
    if (!paused && workout && !workout.completed) {
      intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
      pulse.value = withRepeat(
        withSequence(withTiming(0.85, { duration: 800 }), withTiming(1, { duration: 800 })),
        -1,
        true
      );
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [paused, workout, pulse]);

  const currentTask = workout?.exercises[taskIndex];

  async function handleFinish() {
    if (!workout) return;
    setFinishing(true);
    try {
      await api.completeWorkout(workout.id, undefined, 4);
      router.back();
    } finally {
      setFinishing(false);
    }
  }

  if (!workout) {
    return (
      <View style={styles.screen}>
        <AppText variant="body" muted style={styles.loading}>
          Loading session…
        </AppText>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Animated.View entering={FadeIn}>
          <AppText variant="label" color={colors.primary}>
            Live session
          </AppText>
          <AppText variant="headline" style={styles.workoutTitle}>
            {workout.title}
          </AppText>
        </Animated.View>

        <View style={styles.timerBlock}>
          <AppText variant="label" muted>
            Elapsed
          </AppText>
          <Animated.Text style={[styles.timer, timerStyle]}>{formatTime(elapsed)}</Animated.Text>
        </View>

        {currentTask && (
          <View style={styles.currentTask}>
            <ExerciseSilhouette exerciseName={currentTask.name} size={48} />
            <View style={styles.currentText}>
              <AppText variant="label" muted>
                Current task ({taskIndex + 1} of {workout.exercises.length})
              </AppText>
              <AppText variant="title" style={styles.currentName}>
                {currentTask.name}
              </AppText>
            </View>
          </View>
        )}

        <AppText variant="headline" style={styles.allTasksTitle}>
          Session plan
        </AppText>
        <WorkoutTasks exercises={workout.exercises} showGuides />

        <View style={styles.actions}>
          <View style={styles.actionRow}>
            <CTA
              label={paused ? "Resume" : "Pause"}
              variant="secondary"
              onPress={() => setPaused((p) => !p)}
            />
            <CTA
              label="Next task"
              variant="ghost"
              onPress={() => setTaskIndex((i) => Math.min(i + 1, workout.exercises.length - 1))}
            />
          </View>
          <CTA label="Finish session" fullWidth onPress={handleFinish} loading={finishing} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.screen,
  },
  scroll: { paddingBottom: spacing.xxxl },
  loading: { textAlign: "center", marginTop: 100 },
  workoutTitle: { marginTop: 4, marginBottom: spacing.xxl },
  timerBlock: { alignItems: "center", marginBottom: spacing.section },
  timer: {
    fontSize: 64,
    lineHeight: 72,
    fontFamily: "Inter_700Bold",
    color: colors.textPrimary,
    letterSpacing: -2,
  },
  currentTask: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.section,
  },
  currentText: { flex: 1, gap: 6 },
  currentName: { fontSize: 22 },
  allTasksTitle: { marginBottom: spacing.lg },
  actions: { marginTop: spacing.section, gap: spacing.md },
  actionRow: { flexDirection: "row", gap: spacing.md },
});
