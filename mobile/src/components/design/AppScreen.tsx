import { ScrollView, View, StyleSheet, ViewStyle, StyleProp } from "react-native";
import { ReactNode } from "react";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, layout, spacing } from "@/design-system/tokens";
import { getTabBarInset } from "@/hooks/useTabBarInset";

interface AppScreenProps {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  edges?: ("top" | "bottom" | "left" | "right")[];
  withTabBar?: boolean;
}

export function AppScreen({
  children,
  scroll,
  style,
  edges = ["top", "left", "right"],
  withTabBar = true,
}: AppScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = withTabBar
    ? getTabBarInset(insets.bottom)
    : spacing.xxxl + insets.bottom;

  const contentStyle = [
    styles.content,
    { paddingBottom: bottomPad, paddingHorizontal: layout.screenPadding },
    style,
  ];

  const content = scroll ? (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={contentStyle}
      showsVerticalScrollIndicator={false}
      bounces
    >
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[styles.screen, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingTop: spacing.lg, flexGrow: 1 },
  inner: { width: "100%", maxWidth: layout.maxContentWidth, alignSelf: "center" },
});
