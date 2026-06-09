import React, { ReactNode, useEffect, useState } from "react";
import { StyleProp, ViewStyle, Pressable, View, StyleSheet } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { colors, radius } from "@/design-system/tokens";

const spring = { damping: 18, stiffness: 160 };

export function FadeSlideIn({
  children,
  delay = 0,
  style,
  from = "bottom",
}: {
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  from?: "bottom" | "up" | "none";
}) {
  const entering =
    from === "up"
      ? FadeInUp.delay(delay).duration(480).springify().damping(18)
      : from === "none"
        ? FadeIn.delay(delay).duration(400)
        : FadeInDown.delay(delay).duration(480).springify().damping(18);

  return (
    <Animated.View entering={entering} style={style}>
      {children}
    </Animated.View>
  );
}

export function Stagger({
  children,
  baseDelay = 0,
  step = 70,
}: {
  children: ReactNode[];
  baseDelay?: number;
  step?: number;
}) {
  return (
    <>
      {children.map((child, i) => (
        <FadeSlideIn key={i} delay={baseDelay + i * step}>
          {child}
        </FadeSlideIn>
      ))}
    </>
  );
}

export function PressableScale({
  children,
  onPress,
  disabled,
  style,
  scale = 0.97,
}: {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  scale?: number;
}) {
  const pressed = useSharedValue(0);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(pressed.value, [0, 1], [1, scale], Extrapolation.CLAMP) }],
    opacity: interpolate(pressed.value, [0, 1], [1, 0.92], Extrapolation.CLAMP),
  }));

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: 80 });
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, spring);
      }}
    >
      <Animated.View style={[style, animStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

export function useCountUp(target: number, duration = 900) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let start: number | null = null;
    let frame: number;
    const tick = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCurrent(Math.round(target * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return current;
}

export function AnimatedProgressBar({
  progress,
  color = colors.primary,
  height = 4,
  delay = 0,
}: {
  progress: number;
  color?: string;
  height?: number;
  delay?: number;
}) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = 0;
    width.value = withDelay(
      delay,
      withTiming(Math.min(progress, 100), { duration: 900, easing: Easing.out(Easing.cubic) })
    );
  }, [progress, delay, width]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View style={[styles.track, { height }]}>
      <Animated.View style={[styles.fill, { backgroundColor: color, height }, barStyle]} />
    </View>
  );
}

export function PulseGlow({ color = colors.glowOrange, size = 100 }: { color?: string; size?: number }) {
  const pulse = useSharedValue(0.3);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(0.55, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: 1400, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [pulse]);

  const style = useAnimatedStyle(() => ({
    opacity: pulse.value,
    transform: [{ scale: interpolate(pulse.value, [0.3, 0.55], [0.92, 1.06], Extrapolation.CLAMP) }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export function ShimmerBlock({ height = 80, width = "100%" as const }: { height?: number; width?: number | "100%" }) {
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.linear }), -1, false);
  }, [shimmer]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.35, 0.7, 0.35], Extrapolation.CLAMP),
  }));

  return <Animated.View style={[styles.shimmer, { height, width }, style]} />;
}

export function SkeletonHome() {
  return (
    <View style={styles.skeleton}>
      <ShimmerBlock height={52} width={200} />
      <View style={{ height: 16 }} />
      <ShimmerBlock height={160} />
      <View style={{ height: 20 }} />
      <ShimmerBlock height={140} />
      <View style={{ height: 20 }} />
      <ShimmerBlock height={120} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.full,
    overflow: "hidden",
  },
  fill: { borderRadius: radius.full },
  shimmer: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
  },
  skeleton: { gap: 4 },
});
