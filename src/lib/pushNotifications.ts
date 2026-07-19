import * as Device from "expo-device";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { api } from "@/lib/api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Registers this device for push notifications and returns the Expo push
// token, or null if the user denied permission / this isn't a real device
// (the simulator/emulator can't receive real pushes) / no EAS project is
// configured yet.
export async function getExpoPushToken(): Promise<string | null> {
  if (!Device.isDevice) return null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) {
    // No EAS project configured yet (`eas init`) — can't mint a push token
    // without one. Fails quietly since this shouldn't block sign-in.
    return null;
  }

  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
  } catch {
    return null;
  }
}

export function registerDeviceToken(apiToken: string, expoPushToken: string) {
  return api("/api/v1/notifications/register-device", {
    method: "POST",
    token: apiToken,
    body: { expo_push_token: expoPushToken },
  });
}

export function unregisterDeviceToken(apiToken: string, expoPushToken: string) {
  return api("/api/v1/notifications/unregister-device", {
    method: "POST",
    token: apiToken,
    body: { expo_push_token: expoPushToken },
  });
}
