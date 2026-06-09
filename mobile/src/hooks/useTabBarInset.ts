import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { layout } from "@/design-system/tokens";

/** Space to reserve so scroll content clears the floating tab bar */
export function getTabBarInset(bottomSafeInset: number) {
  const safeBottom = Platform.OS === "ios" ? bottomSafeInset : Math.max(bottomSafeInset, 12);
  return safeBottom + layout.tabBarHeight + layout.tabBarContentGap;
}

export function useTabBarInset() {
  const insets = useSafeAreaInsets();
  return getTabBarInset(insets.bottom);
}
