import * as SecureStore from "expo-secure-store";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";

const STORAGE_KEY_TOKEN = "bayai_access_token";
const STORAGE_KEY_USER  = "bayai_user";

export type AuthUser = {
  id:    string;
  email: string;
  name:  string;
  role?: string;
  hasPaidSubscription?: boolean;
  subscriptionType?:    string;
};

type SigninResult = { ok: true } | { ok: false; message: string };

type AuthState = {
  isLoggedIn:  boolean;
  isLoading:   boolean;
  user:        AuthUser | null;
  accessToken: string | null;
  signin:      (email: string, password: string) => Promise<SigninResult>;
  logout:      () => Promise<void>;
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
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  // TODO: replace with the real /api/v1/auth/signin call later
  const signin = async (email: string, _password: string): Promise<SigninResult> => {
    const authUser: AuthUser = {
      id:    "local-demo-user",
      email,
      name:  email,
      role:  "owner",
      hasPaidSubscription: false,
      subscriptionType:    "free",
    };

    await Promise.all([
      SecureStore.setItemAsync(STORAGE_KEY_TOKEN, "local-demo-token"),
      SecureStore.setItemAsync(STORAGE_KEY_USER, JSON.stringify(authUser)),
    ]);

    setAccessToken("local-demo-token");
    setUser(authUser);
    return { ok: true };
  };

  const logout = async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(STORAGE_KEY_TOKEN),
      SecureStore.deleteItemAsync(STORAGE_KEY_USER),
    ]);
    setAccessToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ isLoggedIn: !!accessToken, isLoading, user, accessToken, signin, logout }}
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
