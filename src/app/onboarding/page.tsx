"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AppNav, Button, Card, Input, Select, Textarea } from "@/components/ui";

const EQUIPMENT_OPTIONS = [
  "SkiErg",
  "Rowing machine",
  "Sled",
  "Wall ball",
  "Sandbag",
  "Kettlebells",
  "Dumbbells",
  "Pull-up bar",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [equipment, setEquipment] = useState<string[]>(["Rowing machine", "Kettlebells"]);

  function toggleEquipment(item: string) {
    setEquipment((prev) =>
      prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item]
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const payload = {
      fitnessLevel: form.get("fitnessLevel"),
      raceDate: form.get("raceDate"),
      daysPerWeek: form.get("daysPerWeek"),
      sessionDuration: form.get("sessionDuration"),
      hasGymAccess: form.get("hasGymAccess") === "true",
      equipment,
      goals: form.get("goals") || undefined,
    };

    const res = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Failed to create plan");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  const defaultRaceDate = new Date();
  defaultRaceDate.setMonth(defaultRaceDate.getMonth() + 3);
  const raceDateStr = defaultRaceDate.toISOString().split("T")[0];

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <Card>
          <h1 className="text-2xl font-bold">Build your training plan</h1>
          <p className="mt-1 text-sm text-muted">
            Tell us about your fitness and race goals. We will generate a periodized HYROX program.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <Select label="Fitness level" name="fitnessLevel" defaultValue="intermediate" required>
              <option value="beginner">Beginner — new to HYROX or functional fitness</option>
              <option value="intermediate">Intermediate — regular training, some race experience</option>
              <option value="advanced">Advanced — strong base, targeting competitive times</option>
            </Select>

            <Input
              label="Race date"
              name="raceDate"
              type="date"
              defaultValue={raceDateStr}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Training days per week" name="daysPerWeek" defaultValue="4" required>
                <option value="3">3 days</option>
                <option value="4">4 days</option>
                <option value="5">5 days</option>
                <option value="6">6 days</option>
              </Select>

              <Select label="Session duration (minutes)" name="sessionDuration" defaultValue="60" required>
                <option value="30">30 min</option>
                <option value="45">45 min</option>
                <option value="60">60 min</option>
                <option value="75">75 min</option>
                <option value="90">90 min</option>
              </Select>
            </div>

            <Select label="Gym access" name="hasGymAccess" defaultValue="true" required>
              <option value="true">Yes — full gym access</option>
              <option value="false">No — home / limited equipment</option>
            </Select>

            <div>
              <p className="mb-2 text-sm text-muted">Available equipment</p>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleEquipment(item)}
                    className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                      equipment.includes(item)
                        ? "border-accent bg-accent/20 text-accent"
                        : "border-card-border text-muted hover:border-muted"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <Textarea
              label="Goals (optional)"
              name="goals"
              placeholder="e.g. Sub-1:30 finish, improve sled push, stay injury-free"
            />

            {error && <p className="text-sm text-red-400">{error}</p>}

            <Button type="submit" className="w-full" disabled={loading || equipment.length === 0}>
              {loading ? "Generating plan..." : "Generate my plan"}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
