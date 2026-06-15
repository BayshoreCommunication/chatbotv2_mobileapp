# BayAI App — Assets

This folder contains all static assets for the **BayAI** mobile application.

---

## Brand Colors

| Name | Hex | Usage |
|---|---|---|
| Primary Blue | `#1447E6` | Buttons, active states, highlights |
| White | `#FFFFFF` | Light mode background |
| Black | `#000000` | Dark mode background |

---

## Required Asset Files

| File | Size | Purpose |
|---|---|---|
| `icon.png` | 1024×1024 | App icon (iOS & Android) |
| `adaptive-icon.png` | 1024×1024 | Android adaptive icon foreground |
| `splash.png` | 1242×2436 | Native splash screen fallback |
| `logo/bayai-logo.png` | Any | In-app logo used across screens |
| `logo/bayai-logo.svg` | Any | Vector source of the logo |

---

## Folder Structure

```
assets/
├── logo/
│   ├── bayai-logo.png           ← Main app logo (PNG)
│   ├── bayai-logo.svg           ← Vector source
│   └── bayai-logo.webp          ← WebP variant
├── icon.png                     ← App icon
├── adaptive-icon.png            ← Android adaptive icon
├── splash.png                   ← Splash screen image
└── README.md                    ← This file
```

---

## About BayAI

**BayAI** is a mobile assistant application. Key features include:

- **Period Tracker** — Calendar-based cycle tracking with dot indicators
- **Find a Specialist** — Search and connect with gynaecology specialists
- **Learn** — Curated articles and featured health stories
- **Chat** — Secure messaging with the BayAI assistant
- **Health Profile** — Personal health setup including cycle and condition data
- **Authentication** — Phone-based OTP login with secure session management

---

## Notes

- All assets should use the brand's primary blue (`#1447E6`) / white / black palette
- Icons are implemented as custom SVG components via `react-native-svg`
- The animated splash screen is handled by `AppSplashScreen.tsx` — the native `splash.png` is only used as a brief fallback before the JS bundle loads
