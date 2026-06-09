import { useCallback, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import { api } from "@/api";
import { useAuth } from "@/auth";
import { AppScreen } from "@/components/design/AppScreen";
import { Leaderboard, DivisionProgress, Metric, Surface, AppText } from "@/components/design";
import { colors, spacing } from "@/design-system/tokens";
import { computeAthleteMetrics } from "@/lib/metrics";

const MOCK_ATHLETES = [
  { name: "M. Andersson", score: 912, division: "World Qualifier" },
  { name: "S. Okonkwo", score: 887, division: "Pro" },
  { name: "L. Martinez", score: 854, division: "Pro" },
  { name: "J. Weber", score: 831, division: "Elite" },
  { name: "K. Tanaka", score: 798, division: "Elite" },
];

export default function RankingsScreen() {
  const { user } = useAuth();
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

  const globalEntries = [
    ...MOCK_ATHLETES.map((a, i) => ({
      rank: i + 1,
      name: a.name,
      score: a.score,
      division: a.division,
    })),
    {
      rank: metrics.globalRank,
      name: user?.name ?? "You",
      score: metrics.hyroxScore,
      division: metrics.division.label,
      isUser: true,
    },
  ]
    .sort((a, b) => b.score - a.score)
    .map((e, i) => ({ ...e, rank: i + 1 }));

  const localEntries = globalEntries.slice(0, 6).map((e, i) => ({
    ...e,
    rank: i + 1,
    isUser: "isUser" in e ? e.isUser : false,
  }));

  return (
    <AppScreen scroll>
      <AppText variant="title">Rankings</AppText>
      <AppText variant="caption" muted style={styles.pageSub}>
        Global, local, and division standings
      </AppText>

      <View style={styles.rankCards}>
        <Surface style={styles.rankCard}>
          <Metric label="Global" value={`#${metrics.globalRank}`} size="small" accent="secondary" />
        </Surface>
        <Surface style={styles.rankCard}>
          <Metric label="Local" value={`#${metrics.localRank}`} size="small" accent="primary" />
        </Surface>
        <Surface style={styles.rankCard}>
          <Metric label="Division" value={`#${metrics.divisionRank}`} size="small" />
        </Surface>
      </View>

      <View style={styles.section}>
        <DivisionProgress
          currentLabel={metrics.division.label}
          nextLabel={metrics.nextDivision?.label ?? null}
          progress={metrics.divisionProgress}
          score={metrics.hyroxScore}
        />
      </View>

      <View style={styles.section}>
        <Leaderboard title="Global" entries={globalEntries.slice(0, 8)} />
      </View>

      <View style={styles.section}>
        <Leaderboard title="Local" entries={localEntries} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  pageSub: { marginBottom: spacing.xxl, marginTop: 4 },
  rankCards: { flexDirection: "row", gap: spacing.md },
  rankCard: { flex: 1 },
  section: { marginTop: spacing.section },
});
