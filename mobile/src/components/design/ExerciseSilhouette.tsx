import { ComponentProps } from "react";
import { View, StyleSheet } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { colors, radius } from "@/design-system/tokens";
import { ExerciseSilhouetteType, getExerciseSilhouetteType } from "@/lib/workout-utils";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

const SILHOUETTE_ICONS: Record<ExerciseSilhouetteType, IconName> = {
  run: "run-fast",
  skierg: "ski-cross-country",
  "sled-push": "human-dolly",
  "sled-pull": "hook",
  burpee: "human-handsdown",
  row: "rowing",
  farmers: "weight-lifter",
  lunges: "walk",
  wallballs: "basketball",
  strength: "dumbbell",
  recovery: "heart-pulse",
  mobility: "yoga",
  bike: "bike",
  warmup: "fire",
  default: "arm-flex",
};

const SILHOUETTE_COLORS: Record<ExerciseSilhouetteType, string> = {
  run: colors.secondary,
  skierg: "#60A5FA",
  "sled-push": colors.primary,
  "sled-pull": "#F97316",
  burpee: "#EF4444",
  row: "#38BDF8",
  farmers: "#A78BFA",
  lunges: "#FBBF24",
  wallballs: colors.primary,
  strength: colors.warning,
  recovery: colors.success,
  mobility: "#86EFAC",
  bike: colors.secondary,
  warmup: "#FB923C",
  default: colors.textMuted,
};

interface ExerciseSilhouetteProps {
  exerciseName: string;
  size?: number;
  type?: ExerciseSilhouetteType;
}

export function ExerciseSilhouette({ exerciseName, size = 40, type }: ExerciseSilhouetteProps) {
  const silhouette = type ?? getExerciseSilhouetteType(exerciseName);
  const icon = SILHOUETTE_ICONS[silhouette];
  const accent = SILHOUETTE_COLORS[silhouette];
  const iconSize = Math.round(size * 0.52);

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: radius.sm,
          backgroundColor: `${accent}18`,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={iconSize} color={accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    justifyContent: "center",
  },
});
