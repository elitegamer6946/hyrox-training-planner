import { useState } from "react";
import { StyleSheet } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/auth";
import { AppScreen } from "@/components/design/AppScreen";
import { CTA, Surface, AppText } from "@/components/design";
import { Input } from "@/components/ui";
import { colors, spacing } from "@/design-system/tokens";

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      router.replace("/(app)/onboarding");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppScreen scroll withTabBar={false}>
      <AppText variant="title" style={styles.title}>
        Create your account
      </AppText>
      <AppText variant="body" muted style={styles.sub}>
        Set up your athlete profile to get started
      </AppText>

      <Surface padding="xl">
        <Input label="Name" value={name} onChangeText={setName} placeholder="Your name" />
        <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="you@email.com" />
        <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Min. 8 characters" />
        {error ? (
          <AppText variant="caption" color={colors.error} style={styles.error}>
            {error}
          </AppText>
        ) : null}
        <CTA label="Create account" fullWidth onPress={handleRegister} loading={loading} />
      </Surface>

      <AppText variant="caption" muted style={styles.link} onPress={() => router.push("/(auth)/login")}>
        Already have an account?{" "}
        <AppText variant="caption" color={colors.primary}>
          Sign in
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
