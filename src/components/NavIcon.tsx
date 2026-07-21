import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";

export type NavIconName = "dashboard" | "leads" | "ai" | "chat" | "settings";

interface Props {
  name:    NavIconName;
  color:   string;
  size?:   number;
  filled?: boolean;
  /** Color for details drawn on top of the `filled` fill (e.g. the chat
   *  bubble's dots) — needs to contrast with `color` itself, so it can't
   *  be hardcoded: pass the theme's content-on-`color` token. */
  fillContentColor?: string;
}

export function NavIcon({ name, color, size = 24, filled = false, fillContentColor = "#fff" }: Props) {
  const sw = filled ? 2.4 : 1.8;

  switch (name) {

    /* ── Dashboard (2x2 grid) ─────────────────────────────────────────── */
    case "dashboard":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="3"  y="3"  width="8" height="8" rx="2" stroke={color} strokeWidth={sw} fill={filled ? color : "none"} />
          <Rect x="13" y="3"  width="8" height="8" rx="2" stroke={color} strokeWidth={sw} fill={filled ? color + "55" : "none"} />
          <Rect x="3"  y="13" width="8" height="8" rx="2" stroke={color} strokeWidth={sw} fill={filled ? color + "55" : "none"} />
          <Rect x="13" y="13" width="8" height="8" rx="2" stroke={color} strokeWidth={sw} fill={filled ? color : "none"} />
        </Svg>
      );

    /* ── Leads (contacts) ────────────────────────────────────────────── */
    case "leads":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="9" cy="8" r="3"
            stroke={color} strokeWidth={sw}
            fill={filled ? color : "none"}
          />
          <Path
            d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            fill={filled ? color + "55" : "none"}
          />
          <Circle cx="17" cy="7" r="2.4" stroke={color} strokeWidth={sw} fill={filled ? color + "55" : "none"} />
          <Path d="M15.2 20c0-2.6 1.8-4.8 4-5.3" stroke={color} strokeWidth={sw} strokeLinecap="round" fill="none" />
        </Svg>
      );

    /* ── AI (sparkle) ─────────────────────────────────────────────────── */
    case "ai":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2.5l2.4 6.1L20.5 11l-6.1 2.4L12 19.5l-2.4-6.1L3.5 11l6.1-2.4L12 2.5z"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
            fill={filled ? color : "none"}
          />
          <Path
            d="M18.5 14.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5z"
            stroke={color}
            strokeWidth={sw * 0.8}
            strokeLinejoin="round"
            fill={filled ? color : "none"}
          />
        </Svg>
      );

    /* ── Chat (rounded bubble with tail) ───────────────────────────── */
    case "chat":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          {/* rounded bubble */}
          <Path
            d="M12 3C7.03 3 3 6.58 3 11c0 2.4 1.1 4.57 2.87 6.1L5 21l4.27-1.53C10.39 19.8 11.18 20 12 20c4.97 0 9-3.58 9-9s-4.03-8-9-8z"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={filled ? color : "none"}
          />
          {/* three dots */}
          <Circle cx="9"  cy="11" r={filled ? 1.1 : 0.9} fill={filled ? fillContentColor : color} />
          <Circle cx="12" cy="11" r={filled ? 1.1 : 0.9} fill={filled ? fillContentColor : color} />
          <Circle cx="15" cy="11" r={filled ? 1.1 : 0.9} fill={filled ? fillContentColor : color} />
        </Svg>
      );

    /* ── Settings (sliders — fills perfectly) ───────────────────────── */
    case "settings":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          {/* top track */}
          <Path d="M4 7h16"  stroke={color} strokeWidth={sw} strokeLinecap="round" />
          {/* top knob */}
          <Circle
            cx="9" cy="7" r="2.8"
            stroke={color} strokeWidth={sw}
            fill={filled ? color : "none"}
          />
          {/* bottom track */}
          <Path d="M4 17h16" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          {/* bottom knob */}
          <Circle
            cx="15" cy="17" r="2.8"
            stroke={color} strokeWidth={sw}
            fill={filled ? color : "none"}
          />
        </Svg>
      );
  }
}
