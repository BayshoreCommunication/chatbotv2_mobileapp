import * as SecureStore from "expo-secure-store";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getExpoPushToken, registerDeviceToken, unregisterDeviceToken } from "@/lib/pushNotifications";

const STORAGE_KEY_TOKEN = "goconverto_access_token";
const STORAGE_KEY_USER  = "goconverto_user";

export type AuthUser = {
  id:    string;
  email: string;
  name:  string;
  role?: string;
  hasPaidSubscription?: boolean;
  subscriptionType?:    string;
  isTeamMember?:        boolean;
  /** "admin" = the owner's full access; "member" = no team management. */
  teamRole?:            "admin" | "member" | null;
  /** The signed-in team member's own email (team sessions only). */
  teamMemberEmail?:     string | null;
};

/** A plain team member — not the owner and not an admin. Same rule as the
 *  web dashboard; the backend re-checks the role on every request. */
export function isRestrictedTeamMember(user: AuthUser | null | undefined): boolean {
  return user?.isTeamMember === true && user?.teamRole !== "admin";
}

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
    const url = `${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/request-login-otp`;
    try {
      console.log("[auth] POST", url);
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      console.log("[auth] request-login-otp status:", res.status);

      const data = await res.json();

      if (!res.ok) {
        return {
          ok: false,
          message: data?.detail ?? "Failed to send sign-in code.",
        };
      }
      return { ok: true };
    } catch (err) {
      console.log("[auth] request-login-otp network error:", url, err);
      return { ok: false, message: "Network error. Check your connection and try again." };
    }
  };

  const verifyLoginOtp = async (email: string, otpCode: string): Promise<SigninResult> => {
    const url = `${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/verify-login-otp`;
    try {
      console.log("[auth] POST", url);
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp_code: otpCode }),
      });
      console.log("[auth] verify-login-otp status:", res.status);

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
        teamRole:            data.team_role ?? null,
        teamMemberEmail:     data.team_member_email ?? null,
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
