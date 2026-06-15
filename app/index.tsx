import { useAuth } from "@/store/AuthContext";
import { Redirect } from "expo-router";

// Smart entry-point redirect based on auth state
export default function Index() {
  const { isLoggedIn, isLoading } = useAuth();

  // Still loading SecureStore — _layout shows spinner
  if (isLoading) return null;

  // Not logged in → Login
  if (!isLoggedIn) return <Redirect href="/login" />;

  // Logged in → Main app
  return <Redirect href="/(tabs)" />;
}
