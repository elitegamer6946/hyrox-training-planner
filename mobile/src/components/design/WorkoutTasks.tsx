import { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Exercise } from "@/api";
import { colors, radius, spacing } from "@/design-system/tokens";
import { formatExercisePrescription, getExerciseGuide } from "@/lib/workout-utils";
import { AppText } from "./AppText";
import { ExerciseSilhouette } from "./ExerciseSilhouette";

interface WorkoutTasksProps {
  exercises: Exercise[];
  max?: number;
  showGuides?: boolean;
  showSilhouettes?: boolean;
  expandable?: boolean;
}

function TaskRow({
  ex,
  index,
  showGuides,
  showSilhouettes,
}: {
  ex: Exercise;
  index: number;
  showGuides: boolean;
  showSilhouettes: boolean;
}) {
  const guide = showGuides ? getExerciseGuide(ex) : undefined;

  return (
    <View style={styles.task}>
      {showSilhouettes ? (
        <ExerciseSilhouette exerciseName={ex.name} size={40} />
      ) : (
        <View style={styles.fallbackStep}>
          <AppText variant="label" color={colors.primary}>
            {index + 1}
          </AppText>
        </View>
      )}
      <View style={styles.body}>
        <AppText variant="bodyMedium">{ex.name}</AppText>
        <AppText variant="caption" color={colors.secondary}>
          {formatExercisePrescription(ex)}
        </AppText>
        {guide && (
          <AppText variant="caption" muted style={styles.guide}>
            {guide}
          </AppText>
        )}
      </View>
    </View>
  );
}

export function WorkoutTasks({
  exercises,
  max = 5,
  showGuides = true,
  showSilhouettes = true,
  expandable = true,
}: WorkoutTasksProps) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = exercises.length > max;
  const visible = expanded || !expandable ? exercises : exercises.slice(0, max);
  const hiddenCount = exercises.length - max;

  if (!exercises.length) {
    return (
      <AppText variant="body" muted>
        No exercises scheduled — enjoy your rest day.
      </AppText>
    );
  }

  return (
    <View style={styles.list}>
      {visible.map((ex, i) => (
        <TaskRow
          key={`${ex.name}-${i}`}
          ex={ex}
          index={i}
          showGuides={showGuides}
          showSilhouettes={showSilhouettes}
        />
      ))}

      {expandable && hasMore && (
        <TouchableOpacity
          style={styles.toggle}
          onPress={() => setExpanded((e) => !e)}
          activeOpacity={0.7}
        >
          <AppText variant="bodyMedium" color={colors.primary}>
            {expanded ? "Show less" : `Show ${hiddenCount} more exercise${hiddenCount === 1 ? "" : "s"}`}
          </AppText>
          <Ionicons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.primary}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  task: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
  },
  fallbackStep: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1, gap: 4 },
  guide: { lineHeight: 18, marginTop: 2 },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    marginTop: spacing.xs,
  },
});
