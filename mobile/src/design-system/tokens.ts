/** Premium dark fitness UI — spacious, soft, readable */

export const colors = {
  background: "#121212",
  backgroundAlt: "#0E0E0E",
  surface: "#1E1E1E",
  surfaceElevated: "#262626",
  surfaceHover: "#2A2A2A",
  border: "rgba(255, 255, 255, 0.08)",
  borderStrong: "rgba(255, 255, 255, 0.14)",
  primary: "#FF6B35",
  primarySoft: "rgba(255, 107, 53, 0.14)",
  primaryMuted: "rgba(255, 107, 53, 0.14)",
  secondary: "#38BDF8",
  secondarySoft: "rgba(56, 189, 248, 0.12)",
  secondaryMuted: "rgba(56, 189, 248, 0.12)",
  success: "#4ADE80",
  successSoft: "rgba(74, 222, 128, 0.12)",
  successMuted: "rgba(74, 222, 128, 0.12)",
  glowOrange: "rgba(255, 107, 53, 0.2)",
  glowCyan: "rgba(56, 189, 248, 0.15)",
  warning: "#FBBF24",
  error: "#F87171",
  textPrimary: "#FAFAFA",
  textSecondary: "#A3A3A3",
  textMuted: "#737373",
  overlay: "rgba(0, 0, 0, 0.4)",
} as const;

export const fontFamily = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 36,
  screen: 24,
} as const;

export const layout = {
  screenPadding: 24,
  tabBarHeight: 64,
  tabBarContentGap: 20,
  maxContentWidth: 500,
  cardPadding: 22,
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  full: 999,
  none: 0,
} as const;

const baseTypography = {
  display: {
    fontSize: 52,
    fontFamily: fontFamily.bold,
    lineHeight: 56,
    letterSpacing: -1,
  },
  title: {
    fontSize: 24,
    fontFamily: fontFamily.bold,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  headline: {
    fontSize: 18,
    fontFamily: fontFamily.semibold,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 16,
    fontFamily: fontFamily.regular,
    lineHeight: 24,
  },
  bodyMedium: {
    fontSize: 16,
    fontFamily: fontFamily.medium,
    lineHeight: 24,
  },
  caption: {
    fontSize: 14,
    fontFamily: fontFamily.regular,
    lineHeight: 20,
  },
  label: {
    fontSize: 12,
    fontFamily: fontFamily.medium,
    lineHeight: 16,
    letterSpacing: 0.3,
  },
  metric: {
    fontSize: 28,
    fontFamily: fontFamily.bold,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  metricSm: {
    fontSize: 22,
    fontFamily: fontFamily.semibold,
    lineHeight: 26,
  },
} as const;

/** Legacy aliases — prefer headline, label, display, metric */
export const typography = {
  ...baseTypography,
  heading: baseTypography.headline,
  subheading: baseTypography.label,
  metricHero: baseTypography.display,
  metricLarge: baseTypography.metric,
  metricMedium: baseTypography.metric,
  metricSmall: baseTypography.metricSm,
} as const;

export const textDefaults = {};

export const divisions = [
  { id: "rookie", label: "Rookie", minScore: 0, color: "#737373" },
  { id: "contender", label: "Contender", minScore: 400, color: "#A3A3A3" },
  { id: "competitor", label: "Competitor", minScore: 550, color: "#38BDF8" },
  { id: "elite", label: "Elite", minScore: 700, color: "#FF6B35" },
  { id: "pro", label: "Pro", minScore: 820, color: "#FBBF24" },
  { id: "world", label: "World Qualifier", minScore: 900, color: "#4ADE80" },
] as const;
