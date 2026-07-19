import * as SecureStore from "expo-secure-store";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getExpoPushToken, registerDeviceToken, unregisterDeviceToken } from "@/lib/pushNotifications";

const STORAGE_KEY_TOKEN = "bayai_access_token";
const STORAGE_KEY_USER  = "bayai_user";

export type AuthUser = {
  id:    string;
  email: string;
  name:  string;
  role?: string;
  hasPaidSubscription?: boolean;
  subscriptionType?:    string;
  isTeamMember?:        boolean;
};

type ActionResult = { ok: true } | { ok: false; message: string };
type SigninResult = { ok: true } | { ok: false; message: string };

type AuthState = {
  isLoggedIn:      boolean;
  isLoading:       boolean;
  user:            AuthUser | null;
  accessToken:     string | null;
  requestLoginOtp: (email: string) => Promise<ActionResult>;
  verifyLoginOtp:  (email: string, otpCode: string) => Promise<SigninResult>;
  logout:          () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading,   setLoading]    = useState(true);
  const [user,        setUser]       = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [token, userJson] = await Promise.all([
          SecureStore.getItemAsync(STORAGE_KEY_TOKEN),
          SecureStore.getItemAsync(STORAGE_KEY_USER),
        ]);
        if (token && userJson) {
          setAccessToken(token);
          setUser(JSON.parse(userJson) as AuthUser);
          void syncPushToken(token);
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  // Re-registers the device's Expo push token against this account — safe
  // to call on every launch/login since the backend just dedupes via
  // $addToSet. Never throws: push setup must not block sign-in.
  const syncPushToken = async (apiToken: string) => {
    try {
      const expoPushToken = await getExpoPushToken();
      if (expoPushToken) await registerDeviceToken(apiToken, expoPushToken);
    } catch {}
  };

  const requestLoginOtp = async (email: string): Promise<ActionResult> => {
    try {
      const res = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/request-login-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        return {
          ok: false,
          message: data?.detail ?? "Failed to send sign-in code.",
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, message: "Network error. Check your connection and try again." };
    }
  };

  const verifyLoginOtp = async (email: string, otpCode: string): Promise<SigninResult> => {
    try {
      const res = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/verify-login-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp_code: otpCode }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        return {
          ok: false,
          message: data?.detail ?? "Invalid or expired code.",
        };
      }

      const token: string = data?.access_token ?? "";

      if (!token || !data?.user_id) {
        return { ok: false, message: "Sign-in failed. Please try again." };
      }

      const authUser: AuthUser = {
        id:                  String(data.user_id),
        email,
        name:                data.company_name ?? email,
        role:                data.role,
        hasPaidSubscription: data.has_paid_subscription ?? false,
        subscriptionType:    data.subscription_type ?? "free",
        isTeamMember:        data.is_team_member ?? false,
      };

      await Promise.all([
        SecureStore.setItemAsync(STORAGE_KEY_TOKEN, token),
        SecureStore.setItemAsync(STORAGE_KEY_USER, JSON.stringify(authUser)),
      ]);

      setAccessToken(token);
      setUser(authUser);
      void syncPushToken(token);
      return { ok: true };
    } catch {
      return { ok: false, message: "Network error. Check your connection and try again." };
    }
  };

  const logout = async () => {
    if (accessToken) {
      try {
        const expoPushToken = await getExpoPushToken();
        if (expoPushToken) await unregisterDeviceToken(accessToken, expoPushToken);
      } catch {}
    }
    await Promise.all([
      SecureStore.deleteItemAsync(STORAGE_KEY_TOKEN),
      SecureStore.deleteItemAsync(STORAGE_KEY_USER),
    ]);
    setAccessToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: !!accessToken,
        isLoading,
        user,
        accessToken,
        requestLoginOtp,
        verifyLoginOtp,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside <AuthProvider>");
  return ctx;
}
