import { View, StyleSheet, TouchableOpacity } from "react-native";
import { colors, radius } from "@/design-system/tokens";
import { AppText } from "./AppText";

interface AthleteHeaderProps {
  name: string;
  greeting?: string;
  onProfilePress?: () => void;
  onCoachPress?: () => void;
}

export function AthleteHeader({ name, greeting, onProfilePress, onCoachPress }: AthleteHeaderProps) {
  const hour = new Date().getHours();
  const defaultGreeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <View style={styles.wrap}>
      <TouchableOpacity style={styles.left} onPress={onProfilePress} activeOpacity={0.7}>
        <View style={styles.avatar}>
          <AppText variant="headline" color={colors.primary}>
            {name.charAt(0).toUpperCase()}
          </AppText>
        </View>
        <View style={styles.textBlock}>
          <AppText variant="caption" muted>
            {greeting ?? defaultGreeting}
          </AppText>
          <AppText variant="headline" numberOfLines={1}>
            {name}
          </AppText>
        </View>
      </TouchableOpacity>
      {onCoachPress && (
        <TouchableOpacity style={styles.coachBtn} onPress={onCoachPress} activeOpacity={0.7}>
          <AppText variant="label" color={colors.secondary}>
            Coach
          </AppText>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
    gap: 16,
  },
  left: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1, minWidth: 0 },
  textBlock: { flex: 1, minWidth: 0, gap: 2 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  coachBtn: {
    backgroundColor: colors.secondarySoft,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full,
  },
});
