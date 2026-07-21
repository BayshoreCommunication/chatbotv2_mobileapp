import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme";

// ── Brand tokens ─────────────────────────────────────────────────────────────
const PRIMARY = "#00E0DA"; // Go Converto teal — accents, glow, progress
const THUNDER_BLACK = "#2D2D2D"; // dark-mode background
const WHITE = "#FFFFFF"; // light-mode background

const LOGO_WHITE = require("../../assets/logo/go-converto-logo-white.png");
const LOGO_BLACK = require("../../assets/logo/go-converto-logo-black.png");

// Logo asset aspect ratio (source: 1387×312)
const LOGO_ASPECT = 1387 / 312;
const LOGO_WIDTH = 220;
const LOGO_HEIGHT = LOGO_WIDTH / LOGO_ASPECT;

interface Props {
  onFinish: () => void;
}

export function AppSplashScreen({ onFinish }: Props) {
  const { isDark } = useTheme();

  const BG = isDark ? THUNDER_BLACK : WHITE;
  const TEXT = isDark ? WHITE : THUNDER_BLACK;
  const TEXT_MUTED = isDark ? "#A8A8A8" : "#6B6B6B";
  const logoSource = isDark ? LOGO_WHITE : LOGO_BLACK;

  const screenOpacity = useRef(new Animated.Value(0)).current;

  // Logo
  const logoScale = useRef(new Animated.Value(0.85)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;

  // Soft glow ring
  const ringScale = useRef(new Animated.Value(0.5)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;

  // Tagline
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY = useRef(new Animated.Value(14)).current;

  // Footer
  const footerOpacity = useRef(new Animated.Value(0)).current;
  const footerY = useRef(new Animated.Value(10)).current;

  // Progress bar
  const barWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade screen in immediately
    Animated.timing(screenOpacity, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();

    // Logo spring in
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Soft glow ring expands
    Animated.sequence([
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(ringScale, {
          toValue: 1.8,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(ringOpacity, {
            toValue: 0.25,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacity, {
            toValue: 0,
            duration: 700,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();

    // Tagline slides up
    Animated.sequence([
      Animated.delay(400),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(textY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Footer slides up
    Animated.sequence([
      Animated.delay(550),
      Animated.parallel([
        Animated.timing(footerOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(footerY, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Progress bar (JS driver — width)
    Animated.sequence([
      Animated.delay(300),
      Animated.timing(barWidth, {
        toValue: 1,
        duration: 2300,
        useNativeDriver: false,
      }),
    ]).start();

    // Fade out and finish
    const t = setTimeout(() => {
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => onFinish());
    }, 3200);

    return () => clearTimeout(t);
  }, []);

  return (
    <Animated.View
      style={[s.wrap, { backgroundColor: BG, opacity: screenOpacity }]}
      pointerEvents="none"
    >
      <StatusBar
        style={isDark ? "light" : "dark"}
        backgroundColor={BG}
        translucent={false}
      />

      {/* ── Centre cluster ── */}
      <View style={s.center}>
        {/* Glow ring — fades out as it grows */}
        <Animated.View
          style={[
            s.ring,
            {
              backgroundColor: PRIMARY,
              opacity: ringOpacity,
              transform: [{ scale: ringScale }],
            },
          ]}
        />

        {/* Logo */}
        <Animated.View
          style={[
            s.logoWrap,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <Image source={logoSource} style={s.logoImage} resizeMode="contain" />
        </Animated.View>

        {/* Tagline */}
        <Animated.View
          style={[
            s.textBlock,
            {
              opacity: textOpacity,
              transform: [{ translateY: textY }],
            },
          ]}
        >
          <Text style={[s.appSub, { color: PRIMARY }]}>AI-Powered Assistant</Text>
        </Animated.View>

        {/* Loading bar */}
        <View style={[s.barTrack, { backgroundColor: `${PRIMARY}33` }]}>
          <Animated.View
            style={[
              s.barFill,
              {
                backgroundColor: PRIMARY,
                shadowColor: PRIMARY,
                width: barWidth.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
              },
            ]}
          />
        </View>
      </View>

      {/* ── Footer ── */}
      <Animated.View
        style={[
          s.footer,
          {
            opacity: footerOpacity,
            transform: [{ translateY: footerY }],
          },
        ]}
      >
        <Text style={[s.footerFrom, { color: TEXT_MUTED }]}>from</Text>
        <Text style={[s.footerName, { color: TEXT }]}>Bayshore Communication</Text>
      </Animated.View>
    </Animated.View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 40,
  },

  // Glow ring — soft ellipse behind the wordmark
  ring: {
    position: "absolute",
    width: LOGO_WIDTH * 1.1,
    height: LOGO_HEIGHT * 3.2,
    borderRadius: LOGO_HEIGHT * 1.6,
  },

  // Logo
  logoWrap: {
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: {
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT,
  },

  // Tagline
  textBlock: {
    alignItems: "center",
    marginTop: 26,
  },
  appSub: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 2.4,
    textTransform: "uppercase",
  },

  // Progress bar
  barTrack: {
    width: 160,
    height: 3,
    borderRadius: 2,
    marginTop: 42,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },

  // Footer
  footer: {
    position: "absolute",
    bottom: 44,
    alignItems: "center",
    gap: 2,
  },
  footerFrom: {
    fontSize: 11,
    letterSpacing: 0.3,
  },
  footerName: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
