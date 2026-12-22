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
// primary   = Thunder Black / White  ← MAIN brand colour (fills, accents, focus)
// secondary = Teal supporting accent
// teal      = supporting teal tint
//
// `primary` flips per theme (Thunder Black on light backgrounds, white on
// dark ones) so it always reads clearly against the page background.
// `primaryText` is the content colour drawn on top of a `primary`-filled
// surface (white on a black fill, Thunder Black on a white fill).
export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textMuted: string;
  // Primary — Thunder Black/white
  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryText: string;
  // Secondary — Teal #00E0DA accent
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

  // ⚫ Primary = Thunder Black/neutral
  primary:      palette.thunderBlack, // fills, badges, focus, progress
  primaryLight: palette.zinc100,
  primaryDark:  palette.black,        // readable text/icons/borders on white
  primaryText:  palette.white,        // content drawn on top of a primary fill

  // 🩵 Secondary = Teal
  secondary:      palette.teal500,    // #00E0DA
  secondaryLight: palette.teal50,     // #E0FFFE — tinted washes
  secondaryDark:  palette.teal700,    // #006F6B — readable text/icons/borders on white
  secondaryText:  palette.thunderBlack,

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

  // ⚪ Primary = White/neutral (reads clearly on Thunder Black)
  primary:      palette.white,
  primaryLight: "#3A3A3A",
  primaryDark:  palette.white,
  primaryText:  palette.thunderBlack, // content drawn on top of a primary fill

  // 🩵 Secondary = Teal (same bright brand value — reads great on Thunder Black)
  secondary:      palette.teal500,    // #00E0DA
  secondaryLight: "#0F3E3C",
  secondaryDark:  palette.teal300,    // lighter teal for text/icons on Thunder Black
  secondaryText:  palette.thunderBlack,

  // 🩵 Teal = supporting tint
  teal:      palette.teal300,
  tealLight: "#0F3E3C",
  tealText:  palette.thunderBlack,

  danger:  palette.red500,
  success: palette.green500,
  warning: palette.amber500,
};
