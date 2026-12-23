import Constants from "expo-constants";

export const config = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000",
  webUrl: "https://www.goconverto.com",
  appVersion: Constants.expoConfig?.version ?? "1.0.0",
  isProd: !__DEV__,
} as const;
