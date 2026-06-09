import { View, StyleSheet, ViewStyle, StyleProp } from "react-native";
import { ReactNode } from "react";
import { colors, radius, layout, spacing } from "@/design-system/tokens";

type PaddingKey = "sm" | "md" | "lg" | "xl";

const paddingMap: Record<PaddingKey, number> = {
  sm: spacing.md,
  md: spacing.lg,
  lg: layout.cardPadding,
  xl: spacing.xxl,
};

interface SurfaceProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: "default" | "elevated" | "accent" | "highlight" | "cyan";
  padding?: number | PaddingKey;
  noPadding?: boolean;
}

export function Surface({
  children,
  style,
  variant = "default",
  padding = layout.cardPadding,
  noPadding,
}: SurfaceProps) {
  const resolvedPadding = typeof padding === "string" ? paddingMap[padding] : padding;

  const variantStyle =
    variant === "elevated"
      ? styles.elevated
      : variant === "accent"
        ? styles.accent
        : variant === "highlight" || variant === "cyan"
          ? styles.highlight
          : styles.default;

  return (
    <View style={[styles.base, variantStyle, !noPadding && { padding: resolvedPadding }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    overflow: "hidden",
  },
  default: {
    backgroundColor: colors.surface,
  },
  elevated: {
    backgroundColor: colors.surfaceElevated,
  },
  accent: {
    backgroundColor: colors.primarySoft,
  },
  highlight: {
    backgroundColor: colors.secondarySoft,
  },
});
