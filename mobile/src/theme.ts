/** @deprecated Use @/design-system — kept for gradual migration */
import { colors as ds, spacing, radius, typography, divisions, shadows } from "@/design-system/tokens";

export const colors = {
  ...ds,
  foreground: ds.textPrimary,
  muted: ds.textSecondary,
  card: ds.surface,
  cardBorder: ds.border,
  accent: ds.primary,
  accentHover: "#FF7A3D",
  error: ds.error,
};

export { spacing, radius, typography, divisions, shadows };
