import { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { api } from "@/api";
import { AppScreen } from "@/components/design/AppScreen";
import { CTA, Surface } from "@/components/design";
import { Input } from "@/components/ui";
import { colors, spacing, typography } from "@/design-system/tokens";

const EQUIPMENT = ["SkiErg", "Rowing machine", "Sled", "Wall ball", "Sandbag", "Kettlebells", "Dumbbells", "Pull-up bar"];
const LEVELS = ["beginner", "intermediate", "advanced"] as const;
const DAYS = [3, 4, 5, 6];
const DURATIONS = [30, 45, 60, 75, 90];

export default function OnboardingScreen() {
  const [fitnessLevel, setFitnessLevel] = useState("intermediate");
  const [raceDate, setRaceDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    return d.toISOString().split("T")[0];
  });
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [sessionDuration, setSessionDuration] = useState(60);
  const [hasGymAccess, setHasGymAccess] = useState(true);
  const [equipment, setEquipment] = useState<string[]>(["Rowing machine", "Kettlebells"]);
  const [goals, setGoals] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function toggleEquipment(item: string) {
    setEquipment((prev) => (prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item]));
  }

  async function handleSubmit() {
    if (equipment.length === 0) {
      setError("SELECT AT LEAST ONE EQUIPMENT OPTION");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await api.submitOnboarding({
        fitnessLevel,
        raceDate,
        daysPerWeek,
        sessionDuration,
        hasGymAccess,
        equipment,
        goals: goals || undefined,
      });
      router.replace("/(app)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "FAILED TO CREATE PLAN");
    } finally {
      setLoading(false);
    }
  }

  function ChipRow({ items, selected, onSelect, labelKey }: {
    items: (string | number)[];
    selected: string | number | boolean;
    onSelect: (v: string | number | boolean) => void;
    labelKey?: (v: string | number) => string;
  }) {
    return (
      <View style={styles.chipRow}>
        {items.map((item) => (
          <TouchableOpacity
            key={String(item)}
            style={[styles.chip, selected === item && styles.chipActive]}
            onPress={() => onSelect(item)}
          >
            <Text style={[styles.chipText, selected === item && styles.chipTextActive]}>
              {(labelKey ? labelKey(item as string | number) : String(item)).toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  return (
    <AppScreen scroll>
      <Text style={styles.title}>ATHLETE SETUP</Text>
      <Text style={styles.sub}>CONFIGURE RACE PARAMETERS</Text>

      <Surface padding="xl">
        <Text style={styles.label}>FITNESS LEVEL</Text>
        <ChipRow items={[...LEVELS]} selected={fitnessLevel} onSelect={(v) => setFitnessLevel(v as string)} />

        <Input label="RACE DATE" value={raceDate} onChangeText={setRaceDate} placeholder="YYYY-MM-DD" />

        <Text style={styles.label}>DAYS / WEEK</Text>
        <ChipRow items={DAYS} selected={daysPerWeek} onSelect={(v) => setDaysPerWeek(v as number)} />

        <Text style={styles.label}>SESSION DURATION (MIN)</Text>
        <ChipRow items={DURATIONS} selected={sessionDuration} onSelect={(v) => setSessionDuration(v as number)} />

        <Text style={styles.label}>GYM ACCESS</Text>
        <ChipRow items={["YES", "NO"]} selected={hasGymAccess ? "YES" : "NO"} onSelect={(v) => setHasGymAccess(v === "YES")} />

        <Text style={styles.label}>EQUIPMENT</Text>
        <View style={styles.chipRow}>
          {EQUIPMENT.map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.chip, equipment.includes(item) && styles.chipActive]}
              onPress={() => toggleEquipment(item)}
            >
              <Text style={[styles.chipText, equipment.includes(item) && styles.chipTextActive]}>
                {item.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input label="GOALS (OPTIONAL)" value={goals} onChangeText={setGoals} multiline placeholder="Sub-1:30, improve sled push..." />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <CTA label="GENERATE TRAINING PLAN" fullWidth onPress={handleSubmit} loading={loading} />
      </Surface>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.textPrimary, fontSize: 22 },
  sub: { ...typography.label, color: colors.textMuted, marginBottom: spacing.xxl },
  label: { ...typography.label, color: colors.textMuted, marginBottom: spacing.sm, marginTop: spacing.md },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 2,
    backgroundColor: colors.background,
  },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.primaryMuted },
  chipText: { ...typography.label, color: colors.textMuted, fontSize: 9 },
  chipTextActive: { color: colors.primary },
  error: { color: colors.error, fontSize: 13, marginBottom: spacing.md },
});
