import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fontFamily, layout, radius } from "@/design-system/tokens";
export default function AppLayout() {
  const insets = useSafeAreaInsets();
  const safeBottom = Platform.OS === "ios" ? insets.bottom : Math.max(insets.bottom, 12);
  const tabBarTotalHeight = safeBottom + layout.tabBarHeight;
  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: {
            backgroundColor: colors.background,
          },
          tabBarStyle: {
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 0,
            height: tabBarTotalHeight,
            backgroundColor: colors.surfaceElevated,
            borderTopWidth: 0,
            borderRadius: radius.lg,
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            paddingBottom: safeBottom + 6,
            paddingTop: 10,
            ...styles.tabShadow,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: {
            fontFamily: fontFamily.medium,
            fontSize: 11,
            marginTop: 2,
          },
          tabBarIconStyle: { marginTop: 2 },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="workouts"
          options={{
            title: "Train",
            tabBarIcon: ({ color, size }) => <Ionicons name="barbell-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="analytics"
          options={{
            title: "Stats",
            tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="rankings"
          options={{
            title: "Rank",
            tabBarIcon: ({ color, size }) => <Ionicons name="trophy-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen name="coach" options={{ href: null }} />
        <Tabs.Screen name="onboarding" options={{ href: null, headerShown: true, title: "Setup" }} />
        <Tabs.Screen name="train/[id]" options={{ href: null, headerShown: false }} />
        <Tabs.Screen name="progress" options={{ href: null }} />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabShadow: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.25,
      shadowRadius: 12,
    },
    android: { elevation: 16 },
    default: {},
  }),
});
