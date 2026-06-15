// ============================================================
//  BayAI Brand Palette — Blue / White / Black
// ============================================================

export const palette = {
  white: "#FFFFFF",
  black: "#000000",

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

  // ── Primary: Blue (#1447E6) ──
  blue50:  "#EEF2FF",
  blue100: "#DCE5FF",
  blue200: "#B9CCFF",
  blue300: "#8FA8FA",
  blue400: "#5478EC",
  blue500: "#1447E6", // Base
  blue600: "#113CC4",
  blue700: "#0E32A1",
  blue800: "#0B277F",
  blue900: "#081C5C",
  blue950: "#05123A",

  // Semantic
  red500:   "#ef4444",
  green500: "#10b981",
  amber500: "#f59e0b",
} as const;

// ── Token type ──────────────────────────────────────────────────────────────
// primary   = Blue  #1447E6  ← MAIN brand colour
// secondary = Black/White neutral accent
// teal      = supporting blue tint
export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textMuted: string;
  // Primary — Blue #1447E6
  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryText: string;
  // Secondary — neutral black/white accent
  secondary: string;
  secondaryLight: string;
  secondaryDark: string;
  secondaryText: string;
  // Teal — supporting blue tint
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
  text:            palette.black,
  textMuted:       palette.zinc500,

  // 🔵 Primary = Blue
  primary:      palette.blue500,    // #1447E6
  primaryLight: palette.blue50,     // #EEF2FF
  primaryDark:  palette.blue700,    // #0E32A1
  primaryText:  palette.white,

  // ⚫ Secondary = Black/neutral
  secondary:      palette.zinc900,
  secondaryLight: palette.zinc100,
  secondaryDark:  palette.black,
  secondaryText:  palette.white,

  // 🩵 Teal = supporting blue tint
  teal:      palette.blue400,
  tealLight: palette.blue50,
  tealText:  palette.white,

  danger:  palette.red500,
  success: palette.green500,
  warning: palette.amber500,
};

export const darkColors: ThemeColors = {
  background:      palette.black,
  surface:         "#121212",
  surfaceElevated: "#1e1e1e",
  border:          "#2e2e2e",
  text:            palette.white,
  textMuted:       palette.zinc400,

  // 🔵 Primary = Blue (lighter for contrast on black)
  primary:      palette.blue400,    // #5478EC
  primaryLight: "#10204d",
  primaryDark:  palette.blue200,
  primaryText:  palette.white,

  // ⚪ Secondary = White/neutral
  secondary:      palette.zinc100,
  secondaryLight: "#1f1f1f",
  secondaryDark:  palette.white,
  secondaryText:  palette.black,

  // 🩵 Teal = supporting blue tint
  teal:      palette.blue300,
  tealLight: "#10204d",
  tealText:  palette.blue950,

  danger:  palette.red500,
  success: palette.green500,
  warning: palette.amber500,
};
