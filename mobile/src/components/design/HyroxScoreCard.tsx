import { View, StyleSheet } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { colors, radius, layout } from "@/design-system/tokens";
import { AppText } from "./AppText";
import { useCountUp } from "./motion";

interface HyroxScoreCardProps {
  score: number;
  division: string;
  footer?: string;
}

export function HyroxScoreCard({ score, division, footer }: HyroxScoreCardProps) {
  const animatedScore = useCountUp(score, 1000);

  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.wrap}>
      <View style={styles.top}>
        <AppText variant="label" muted>
          Hyrox score
        </AppText>
        <View style={styles.badge}>
          <AppText variant="label" color={colors.primary}>
            {division}
          </AppText>
        </View>
      </View>

      <AppText variant="display" style={styles.score}>
        {animatedScore}
      </AppText>

      {footer && (
        <AppText variant="caption" muted style={styles.footer}>
          {footer}
        </AppText>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: layout.cardPadding,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  badge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  score: {
    fontSize: 44,
    lineHeight: 48,
  },
  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
