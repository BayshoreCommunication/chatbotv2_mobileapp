import * as NativeSplash from "expo-splash-screen";
import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppSplashScreen } from "@/components/AppSplashScreen";
import { AuthProvider, useAuth } from "@/store/AuthContext";
import { TabBarVisibilityProvider } from "@/store/TabBarVisibilityContext";
import { ThemeProvider, useTheme } from "@/theme";

NativeSplash.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    NativeSplash.hideAsync().catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <TabBarVisibilityProvider>
              <RootStack />
              {!splashDone && (
                <AppSplashScreen onFinish={() => setSplashDone(true)} />
              )}
            </TabBarVisibilityProvider>
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// Routes a tapped push notification to the relevant screen. Handles both
// a tap while the app is running/backgrounded (the listener) and a cold
// start caused by tapping a notification (getLastNotificationResponseAsync).
function useNotificationRouting() {
  const router = useRouter();
  const handledColdStart = useRef(false);

  useEffect(() => {
    const route = (data: Record<string, unknown> | undefined) => {
      if (data?.lead_id) {
        router.push(`/(tabs)/leads?leadId=${data.lead_id}` as never);
      } else if (data?.session_id) {
        router.push(`/(tabs)/chat?sessionId=${data.session_id}` as never);
      } else {
        router.push("/(tabs)" as never);
      }
    };

    if (!handledColdStart.current) {
      handledColdStart.current = true;
      Notifications.getLastNotificationResponseAsync().then((response) => {
        if (response) route(response.notification.request.content.data as Record<string, unknown>);
      });
    }

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      route(response.notification.request.content.data as Record<string, unknown>);
    });
    return () => sub.remove();
  }, [router]);
}

function RootStack() {
  const theme        = useTheme();
  const { isLoading } = useAuth();
  useNotificationRouting();

  const barStyle = theme.isDark ? "light" : "dark";
  const barBg    = theme.colors.background;

  // Wait for SecureStore to load before routing
  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center",
                     backgroundColor: theme.colors.background }}>
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={barStyle} backgroundColor={barBg} translucent={false} />
      <Stack
        screenOptions={{
          headerStyle:       { backgroundColor: theme.colors.background },
          headerTitleStyle:  { color: theme.colors.text },
          headerTintColor:   theme.colors.text,
          contentStyle:      { backgroundColor: theme.colors.background },
          headerShadowVisible: false,
          animation:         "slide_from_right",
        }}
      >
        <Stack.Screen name="index"   options={{ headerShown: false }} />
        <Stack.Screen name="login"   options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)"  options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" options={{ title: "Not found" }} />
      </Stack>
    </>
  );
}
