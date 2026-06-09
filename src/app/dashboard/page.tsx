"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { AppNav, Badge, Button, Card, StatCard } from "@/components/ui";
import type { Exercise } from "@/lib/types";

interface DashboardData {
  needsOnboarding: boolean;
  profile?: { fitnessLevel: string; raceDate: string };
  plan?: { phase: string; raceDate: string; daysToRace: number };
  stats?: { completed: number; total: number; completionRate: number; missed: number };
  todaysWorkout?: {
    id: string;
    title: string;
    description: string;
    workoutType: string;
    estimatedMinutes: number;
    intensity: string;
    exercises: Exercise[];
  } | null;
  upcoming?: Array<{
    id: string;
    title: string;
    scheduledDate: string;
    workoutType: string;
    estimatedMinutes: number;
  }>;
  notifications?: Array<{ id: string; title: string; message: string; type: string }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen">
        <AppNav />
        <main className="mx-auto max-w-6xl px-4 py-12 text-muted">Loading dashboard...</main>
      </div>
    );
  }

  if (data?.needsOnboarding) {
    return (
      <div className="min-h-screen">
        <AppNav />
        <main className="mx-auto max-w-lg px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Let&apos;s build your plan</h1>
          <p className="mt-2 text-muted">Complete onboarding to get your personalized HYROX program.</p>
          <Link href="/onboarding" className="mt-6 inline-block">
            <Button>Start onboarding</Button>
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-1 text-muted">
            {data?.plan?.daysToRace} days to race · {data?.plan?.phase} phase ·{" "}
            {data?.profile?.fitnessLevel} level
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Completion rate" value={`${data?.stats?.completionRate ?? 0}%`} />
          <StatCard
            label="Workouts done"
            value={`${data?.stats?.completed ?? 0}/${data?.stats?.total ?? 0}`}
          />
          <StatCard label="Missed sessions" value={data?.stats?.missed ?? 0} />
          <StatCard
            label="Race day"
            value={data?.plan?.raceDate ? format(new Date(data.plan.raceDate), "MMM d") : "—"}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Today&apos;s workout</h2>
              {data?.todaysWorkout && (
                <Badge tone="accent">{data.todaysWorkout.workoutType.replace("_", " ")}</Badge>
              )}
            </div>
            {data?.todaysWorkout ? (
              <div className="mt-4">
                <h3 className="text-xl font-bold">{data.todaysWorkout.title}</h3>
                <p className="mt-1 text-sm text-muted">{data.todaysWorkout.description}</p>
                <p className="mt-2 text-sm text-muted">
                  ~{data.todaysWorkout.estimatedMinutes} min · {data.todaysWorkout.intensity} intensity
                </p>
                <Link href={`/workouts?id=${data.todaysWorkout.id}`} className="mt-4 inline-block">
                  <Button>View workout</Button>
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-muted">Rest day — recover well and prep for your next session.</p>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">Upcoming</h2>
            <ul className="mt-4 space-y-3">
              {data?.upcoming?.map((w) => (
                <li key={w.id} className="flex items-center justify-between border-b border-card-border pb-3 last:border-0">
                  <div>
                    <p className="font-medium">{w.title}</p>
                    <p className="text-xs text-muted">
                      {format(new Date(w.scheduledDate), "EEE, MMM d")} · {w.estimatedMinutes} min
                    </p>
                  </div>
                  <Badge>{w.workoutType.replace("_", " ")}</Badge>
                </li>
              ))}
            </ul>
            <Link href="/workouts" className="mt-4 inline-block text-sm text-accent hover:underline">
              View all workouts →
            </Link>
          </Card>
        </div>

        {data?.notifications && data.notifications.length > 0 && (
          <Card>
            <h2 className="text-lg font-semibold">Notifications</h2>
            <ul className="mt-4 space-y-3">
              {data.notifications.map((n) => (
                <li key={n.id} className="rounded-lg border border-card-border p-3">
                  <p className="font-medium">{n.title}</p>
                  <p className="text-sm text-muted">{n.message}</p>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Need guidance?</h2>
            <p className="text-sm text-muted">
              Ask your AI coach about pacing, missed workouts, or race strategy.
            </p>
          </div>
          <Link href="/coach">
            <Button variant="secondary">Talk to AI Coach</Button>
          </Link>
        </Card>
      </main>
    </div>
  );
}
