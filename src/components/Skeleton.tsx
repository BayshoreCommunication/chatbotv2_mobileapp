import { useEffect, useRef } from "react";
import { Animated, ViewStyle } from "react-native";
import { useTheme } from "@/theme";

/** Pulsing placeholder block — used everywhere data is still loading from the API. */
export function SkeletonBlock({ style }: { style?: ViewStyle }) {
  const { colors } = useTheme();
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        { backgroundColor: colors.border, borderRadius: 8, opacity: pulse },
        style,
      ]}
    />
  );
}
