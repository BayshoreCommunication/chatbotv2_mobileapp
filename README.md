# Go Converto — Mobile App

The mobile app for [Go Converto](https://www.goconverto.com), the AI chatbot platform for businesses.
Business owners and their team can follow conversations, leads and chatbot training from their phone.
The web app is at https://www.goconverto.com.

Built with **Expo SDK 54 + React Native + TypeScript** and `expo-router`.

---

## Screens

| Tab | What it does |
|---|---|
| Dashboard | Stats, charts and notifications |
| Chat | Live chat history across Website, Messenger, Instagram and WhatsApp |
| Leads | Collected leads, lead details and lead email notifications |
| AI | Train the chatbot (knowledge base, website, FAQs) |
| Settings | Account, company profile, team access, theme |

Sign-in uses an email code. New accounts are created on the web at https://www.goconverto.com.

---

## Getting started

```bash
npm install
npx expo start
```

Set the API URL in `.env` (gitignored):

```
EXPO_PUBLIC_API_URL=https://api.bayshorecommunication.com
```

---

## Builds (EAS)

The Expo project is `@goconvertos-team/goconverto`.

| | |
|---|---|
| App name | Go Converto |
| iOS bundle ID / Android package | `com.goconverto.app` |
| URL scheme | `goconverto://` |

```bash
npx eas-cli login                                   # use the goconvertos-team account
npx eas-cli build --platform android --profile preview      # installable APK
npx eas-cli build --platform all --profile production       # store builds
npx eas-cli submit --platform all                            # upload to the stores
```

`eas.json` sets `EXPO_PUBLIC_API_URL` for every build profile, since `.env` is not uploaded.
iOS builds need an Apple Developer account; EAS asks you to sign in to it the first time.
