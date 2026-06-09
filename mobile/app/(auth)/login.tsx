import { useState } from "react";
import { StyleSheet } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/auth";
import { api } from "@/api";
import { AppScreen } from "@/components/design/AppScreen";
import { CTA, Surface, AppText } from "@/components/design";
import { Input } from "@/components/ui";
import { colors, spacing } from "@/design-system/tokens";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      const data = await api.getDashboard();
      router.replace(data.needsOnboarding ? "/(app)/onboarding" : "/(app)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppScreen scroll withTabBar={false}>
      <AppText variant="title" style={styles.title}>
        Welcome back
      </AppText>
      <AppText variant="body" muted style={styles.sub}>
        Sign in to continue your training
      </AppText>

      <Surface padding="xl">
        <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="you@email.com" />
        <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Your password" />
        {error ? (
          <AppText variant="caption" color={colors.error} style={styles.error}>
            {error}
          </AppText>
        ) : null}
        <CTA label="Sign in" fullWidth onPress={handleLogin} loading={loading} />
      </Surface>

      <AppText variant="caption" muted style={styles.link} onPress={() => router.push("/(auth)/register")}>
        No account?{" "}
        <AppText variant="caption" color={colors.primary}>
          Create one
        </AppText>
      </AppText>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.sm },
  sub: { marginBottom: spacing.xxl },
  error: { marginBottom: spacing.md },
  link: { textAlign: "center", marginTop: spacing.xl },
});
