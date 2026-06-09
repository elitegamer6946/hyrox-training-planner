import { Text, TextProps, StyleSheet } from "react-native";
import { colors, typography } from "@/design-system/tokens";

type Variant = keyof typeof typography;

interface AppTextProps extends TextProps {
  variant?: Variant;
  color?: string;
  muted?: boolean;
}

export function AppText({ variant = "body", color, muted, style, children, ...props }: AppTextProps) {
  return (
    <Text
      style={[
        typography[variant],
        { color: color ?? (muted ? colors.textMuted : colors.textPrimary) },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
}

export const text = StyleSheet.create({
  secondary: { color: colors.textSecondary },
  muted: { color: colors.textMuted },
  primary: { color: colors.primary },
  secondaryAccent: { color: colors.secondary },
  success: { color: colors.success },
});
