import { StyleSheet, ActivityIndicator } from "react-native";
import { colors, radius, typography } from "@/design-system/tokens";
import { PressableScale } from "./motion";
import { AppText } from "./AppText";

interface CTAProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: "md" | "lg";
}

export function CTA({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  fullWidth,
  size = "lg",
}: CTAProps) {
  const isPrimary = variant === "primary";
  const isGhost = variant === "ghost";

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        isPrimary && styles.primary,
        variant === "secondary" && styles.secondary,
        isGhost && styles.ghost,
        size === "lg" && styles.lg,
        fullWidth && styles.full,
        (disabled || loading) && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? "#fff" : colors.primary} />
      ) : (
        <AppText
          variant="bodyMedium"
          color={isPrimary ? "#FFFFFF" : isGhost ? colors.textSecondary : colors.textPrimary}
        >
          {label}
        </AppText>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    minHeight: 48,
  },
  lg: {
    minHeight: 54,
    paddingVertical: 16,
    borderRadius: radius.md,
  },
  full: { width: "100%" },
  disabled: { opacity: 0.5 },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surfaceElevated,
  },
  ghost: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.border,
  },
});
