import { View, StyleSheet } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { AppScreen } from "@/components/design/AppScreen";
import { CTA, AppText } from "@/components/design";
import { colors, spacing, radius } from "@/design-system/tokens";

const features = [
  "Personalized training plans",
  "Live training mode",
  "Hyrox performance score",
  "AI coaching",
];

export default function WelcomeScreen() {
  return (
    <AppScreen withTabBar={false}>
      <LinearGradient colors={["rgba(255,107,53,0.08)", "transparent"]} style={styles.hero}>
        <AppText variant="label" color={colors.primary} style={styles.brand}>
          HYROX PLAN
        </AppText>
        <AppText variant="display" style={styles.title}>
          Train smarter.{"\n"}Race harder.
        </AppText>
        <AppText variant="body" muted style={styles.sub}>
          Periodized HYROX prep with live analytics and coaching built for competitive athletes.
        </AppText>

        <View style={styles.features}>
          {features.map((f) => (
            <View key={f} style={styles.feature}>
              <View style={styles.featureDot} />
              <AppText variant="body" muted>
                {f}
              </AppText>
            </View>
          ))}
        </View>

        <CTA label="Create account" fullWidth onPress={() => router.push("/(auth)/register")} />
        <View style={{ height: spacing.md }} />
        <CTA label="Log in" variant="secondary" fullWidth onPress={() => router.push("/(auth)/login")} />
      </LinearGradient>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, justifyContent: "center", paddingVertical: spacing.xxxl },
  brand: { letterSpacing: 2, marginBottom: spacing.xl },
  title: { fontSize: 40, lineHeight: 46 },
  sub: { marginTop: spacing.lg, marginBottom: spacing.xxxl, lineHeight: 26 },
  features: { marginBottom: spacing.xxxl, gap: spacing.md },
  feature: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  featureDot: {
    width: 8,
    height: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
});
