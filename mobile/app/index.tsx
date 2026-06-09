import { useEffect } from "react";
import { router } from "expo-router";
import { useAuth } from "@/auth";
import { LoadingScreen } from "@/components/ui";
import { api } from "@/api";

export default function Index() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/(auth)/welcome");
      return;
    }

    api
      .getDashboard()
      .then((data) => {
        if (data.needsOnboarding) {
          router.replace("/(app)/onboarding");
        } else {
          router.replace("/(app)");
        }
      })
      .catch(() => router.replace("/(auth)/welcome"));
  }, [user, loading]);

  return <LoadingScreen />;
}
