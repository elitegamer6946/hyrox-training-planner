import { View, StyleSheet } from "react-native";
import { colors, radius, layout } from "@/design-system/tokens";
import { AppText } from "./AppText";

export interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  division: string;
  isUser?: boolean;
}

interface LeaderboardProps {
  title: string;
  entries: LeaderboardEntry[];
}

export function Leaderboard({ title, entries }: LeaderboardProps) {
  return (
    <View style={styles.wrap}>
      <AppText variant="headline" style={styles.title}>
        {title}
      </AppText>
      {entries.map((entry, index) => (
        <View
          key={`${entry.rank}-${entry.name}`}
          style={[
            styles.row,
            entry.isUser && styles.rowUser,
            index === entries.length - 1 && styles.rowLast,
          ]}
        >
          <AppText variant="bodyMedium" color={entry.rank <= 3 ? colors.primary : colors.textMuted} style={styles.rank}>
            #{entry.rank}
          </AppText>
          <View style={styles.info}>
            <AppText variant="bodyMedium" color={entry.isUser ? colors.primary : colors.textPrimary} numberOfLines={1}>
              {entry.name}
            </AppText>
            <AppText variant="label" muted>
              {entry.division}
            </AppText>
          </View>
          <AppText variant="metricSm" color={entry.isUser ? colors.primary : colors.textPrimary}>
            {entry.score}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  title: {
    padding: layout.cardPadding,
    paddingBottom: layout.cardPadding - 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: layout.cardPadding,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  rowLast: {},
  rowUser: {
    backgroundColor: colors.primarySoft,
  },
  rank: { width: 36 },
  info: { flex: 1, gap: 2, minWidth: 0 },
});
