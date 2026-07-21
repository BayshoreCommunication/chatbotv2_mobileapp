// ============================================================
//  Go Converto Brand Palette — Teal / Thunder Black / White
// ============================================================

export const palette = {
  white: "#FFFFFF",
  black: "#000000",
  thunderBlack: "#2D2D2D",

  // Neutrals
  zinc50:  "#FAFAFA",
  zinc100: "#F4F4F5",
  zinc200: "#E4E4E7",
  zinc300: "#D4D4D8",
  zinc400: "#A1A1AA",
  zinc500: "#71717A",
  zinc600: "#52525B",
  zinc700: "#3F3F46",
  zinc800: "#27272A",
  zinc900: "#18181B",
  zinc950: "#09090B",

  // ── Primary: Teal (#00E0DA) ──
  teal50:  "#E0FFFE",
  teal100: "#B8FBF8",
  teal200: "#80F5F0",
  teal300: "#40EBE5",
  teal400: "#12D9D2",
  teal500: "#00E0DA", // Base — exact brand primary
  teal600: "#00B8B3",
  teal700: "#006F6B", // Deep, WCAG-AA readable as text/border on white
  teal800: "#005956",
  teal900: "#003330",

  // Semantic
  red500:   "#ef4444",
  green500: "#10b981",
  amber500: "#f59e0b",
} as const;

// ── Token type ──────────────────────────────────────────────────────────────
// primary   = Teal          #00E0DA  ← MAIN brand colour (fills, accents)
// secondary = Thunder Black / White neutral accent
// teal      = supporting teal tint
//
// `primary` is a bright, light accent — great as a fill or against Thunder
// Black, but too light for body text/icons directly on a white page. Use
// `primaryDark` for that (it flips per theme: deep teal on light backgrounds,
// bright teal on dark ones) and `primaryText` for content drawn on top of a
// `primary`-filled surface (always Thunder Black — the fill is equally bright
// in both themes).
export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textMuted: string;
  // Primary — Teal #00E0DA
  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryText: string;
  // Secondary — Thunder Black/white accent
  secondary: string;
  secondaryLight: string;
  secondaryDark: string;
  secondaryText: string;
  // Teal — supporting teal tint
  teal: string;
  tealLight: string;
  tealText: string;
  // Semantic
  danger: string;
  success: string;
  warning: string;
};

export const lightColors: ThemeColors = {
  background:      palette.white,
  surface:         palette.zinc50,
  surfaceElevated: palette.white,
  border:          palette.zinc200,
  text:            palette.thunderBlack,
  textMuted:       palette.zinc500,

  // 🩵 Primary = Teal
  primary:      palette.teal500,    // #00E0DA — fills, badges, progress
  primaryLight: palette.teal50,     // #E0FFFE — tinted washes
  primaryDark:  palette.teal700,    // #006F6B — readable text/icons/borders on white
  primaryText:  palette.thunderBlack, // content drawn on top of a primary fill

  // ⚫ Secondary = Thunder Black/neutral
  secondary:      palette.thunderBlack,
  secondaryLight: palette.zinc100,
  secondaryDark:  palette.black,
  secondaryText:  palette.white,

  // 🩵 Teal = supporting tint
  teal:      palette.teal400,
  tealLight: palette.teal50,
  tealText:  palette.thunderBlack,

  danger:  palette.red500,
  success: palette.green500,
  warning: palette.amber500,
};

export const darkColors: ThemeColors = {
  background:      palette.thunderBlack, // #2D2D2D
  surface:         "#383838",
  surfaceElevated: "#434343",
  border:          "#4D4D4D",
  text:            palette.white,
  textMuted:       "#A8A8A8",

  // 🩵 Primary = Teal (same bright brand value — reads great on Thunder Black)
  primary:      palette.teal500,    // #00E0DA
  primaryLight: "#0F3E3C",
  primaryDark:  palette.teal300,    // lighter teal for text/icons on Thunder Black
  primaryText:  palette.thunderBlack, // content drawn on top of a primary fill

  // ⚪ Secondary = White/neutral
  secondary:      palette.white,
  secondaryLight: "#3A3A3A",
  secondaryDark:  palette.white,
  secondaryText:  palette.thunderBlack,

  // 🩵 Teal = supporting tint
  teal:      palette.teal300,
  tealLight: "#0F3E3C",
  tealText:  palette.thunderBlack,

  danger:  palette.red500,
  success: palette.green500,
  warning: palette.amber500,
};
