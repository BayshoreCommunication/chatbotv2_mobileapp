/**
 * Shared motion for the app: popups that ease in and out, buttons that give a
 * little under the finger, and list rows that slide in and fade out.
 *
 * Everything follows the phone's "Reduce Motion" setting: layout animations do
 * on their own (Reanimated's default), and the popup below checks it itself.
 */
import { ReactNode, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  FadeIn,
  FadeInDown,
  FadeOut,
  interpolate,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

// ── Presets ───────────────────────────────────────────────────────────────────

const OPEN_SPRING = { damping: 22, stiffness: 260, mass: 0.8 };
const PRESS_SPRING = { damping: 18, stiffness: 420, mass: 0.6 };

/** A row joining a list (a new email, a new team member). */
export const rowEntering = FadeInDown.duration(240);
/** A row leaving a list (removed). */
export const rowExiting = FadeOut.duration(160);
/** Lets the rest of a list (and its card) glide into place when a row comes or goes. */
export const listLayout = LinearTransition.duration(220);
/** Content swapping in place (edit mode, loaded data). */
export const swapEntering = FadeIn.duration(200);
export const swapExiting = FadeOut.duration(120);

/** List items fading in one after another (only the first few are staggered,
 *  so long lists don't keep animating). */
export function itemEntering(index: number) {
  // Items further down (mounted later while scrolling) come in right away.
  return FadeInDown.delay(index < 8 ? index * 35 : 0).duration(260);
}

/** Sections appearing one after another when a screen first opens. */
export function sectionEntering(index: number) {
  return FadeInDown.delay(Math.min(index, 6) * 60).duration(320);
}

// ── Pressable that scales down a touch while pressed ─────────────────────────

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PressableScale({
  style,
  scaleTo = 0.94,
  onPressIn,
  onPressOut,
  ...rest
}: Omit<PressableProps, "style"> & { style?: StyleProp<ViewStyle>; scaleTo?: number }) {
  const scale = useSharedValue(1);
  const pressed = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      {...rest}
      style={[style, pressed]}
      onPressIn={(e) => {
        scale.value = withSpring(scaleTo, PRESS_SPRING);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, PRESS_SPRING);
        onPressOut?.(e);
      }}
    />
  );
}

// ── Popup ─────────────────────────────────────────────────────────────────────

/**
 * A centred popup: the backdrop fades in while the sheet springs up from a
 * slightly smaller size, and both ease out again on close before the Modal is
 * actually removed. `children` is the sheet itself (it brings its own
 * background, width and padding). The keyboard pushes it up instead of
 * covering it.
 */
export function AnimatedModal({
  visible,
  onClose,
  onShow,
  dismissable = true,
  placement = "center",
  children,
}: {
  visible: boolean;
  /** Backdrop tap and Android back button. */
  onClose: () => void;
  /** Runs once the popup has finished opening. */
  onShow?: () => void;
  /** False while something is in progress (saving) — taps outside do nothing. */
  dismissable?: boolean;
  /** "center" — a card in the middle; "bottom" — a sheet that slides up from the bottom edge. */
  placement?: "center" | "bottom";
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      if (mounted) {
        // Reopened while it was still closing.
        progress.value = reduceMotion ? 1 : withSpring(1, OPEN_SPRING);
      } else {
        setMounted(true); // opens in onModalShow below
      }
    } else if (mounted) {
      progress.value = withTiming(
        0,
        { duration: reduceMotion ? 0 : 170, easing: Easing.in(Easing.quad) },
        (finished) => {
          if (finished) scheduleOnRN(setMounted, false);
        },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const onModalShow = () => {
    progress.value = reduceMotion ? 1 : withSpring(1, OPEN_SPRING);
    onShow?.();
  };

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
  }));
  const bottom = placement === "bottom";
  const sheetStyle = useAnimatedStyle(() =>
    bottom
      ? {
          transform: [
            { translateY: interpolate(progress.value, [0, 1], [500, 0], Extrapolation.CLAMP) },
          ],
        }
      : {
          opacity: interpolate(progress.value, [0, 0.6], [0, 1], Extrapolation.CLAMP),
          transform: [
            { translateY: interpolate(progress.value, [0, 1], [18, 0]) },
            { scale: interpolate(progress.value, [0, 1], [0.92, 1]) },
          ],
        },
  );

  const close = () => {
    if (dismissable) onClose();
  };

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onShow={onModalShow}
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={bottom ? s.bottom : s.center}
      >
        <Animated.View style={[StyleSheet.absoluteFill, s.backdrop, backdropStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View style={[bottom ? s.sheetWrapBottom : s.sheetWrap, sheetStyle]}>{children}</Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  bottom: { flex: 1, justifyContent: "flex-end" },
  backdrop: { backgroundColor: "rgba(0,0,0,0.45)" },
  sheetWrap: { width: "100%", alignItems: "center" },
  sheetWrapBottom: { width: "100%" },
});
