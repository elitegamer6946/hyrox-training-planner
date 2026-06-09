import { View, StyleSheet, ScrollView } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { HYROX_RACE_PATH } from "@/lib/stations";
import { colors, radius, layout } from "@/design-system/tokens";
import { AppText } from "./AppText";

interface RacePathProps {
  completedIds: string[];
}

function StationNode({
  label,
  done,
  isRun,
  index,
}: {
  label: string;
  done: boolean;
  isRun: boolean;
  index: number;
}) {
  return (
    <Animated.View entering={ZoomIn.delay(index * 35).duration(280).springify().damping(16)}>
      <View
        style={[
          styles.node,
          isRun ? styles.nodeRun : styles.nodeStation,
          done && styles.nodeDone,
        ]}
      >
        <AppText variant="label" color={done ? colors.textPrimary : colors.textMuted} numberOfLines={1}>
          {label}
        </AppText>
      </View>
    </Animated.View>
  );
}

export function RacePath({ completedIds }: RacePathProps) {
  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.wrap}>
      <AppText variant="headline" style={styles.title}>
        Race path
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.track}>
        {HYROX_RACE_PATH.map((station, index) => {
          const done = completedIds.includes(station.id);
          const isRun = station.type === "run";
          const label = isRun ? "Run" : (station.shortLabel ?? station.label.split(" ")[0]);

          return (
            <View key={station.id} style={styles.nodeWrap}>
              <StationNode label={label} done={done} isRun={isRun} index={index} />
              {index < HYROX_RACE_PATH.length - 1 && (
                <View style={[styles.connector, done && styles.connectorDone]} />
              )}
            </View>
          );
        })}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: layout.cardPadding,
  },
  title: { marginBottom: 16 },
  track: { alignItems: "center", paddingVertical: 8, gap: 0 },
  nodeWrap: { flexDirection: "row", alignItems: "center" },
  node: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    minWidth: 52,
    alignItems: "center",
  },
  nodeRun: { backgroundColor: colors.secondarySoft },
  nodeStation: {},
  nodeDone: { backgroundColor: colors.primarySoft },
  nodeText: {},
  nodeTextDone: {},
  connector: {
    width: 20,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: 4,
  },
  connectorDone: { backgroundColor: colors.primary },
  legend: { flexDirection: "row", gap: 20, marginTop: 16 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: radius.full },
  legendDone: { backgroundColor: colors.primary },
  legendPending: { backgroundColor: colors.surfaceElevated },
  legendText: {},
});
