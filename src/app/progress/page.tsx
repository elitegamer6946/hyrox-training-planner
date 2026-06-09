"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppNav, Card, StatCard } from "@/components/ui";

interface ProgressData {
  weeklyProgress: Array<{ week: string; completed: number; scheduled: number; rate: number }>;
  typeBreakdown: Array<{ type: string; completed: number; scheduled: number }>;
  completedWorkouts: Array<{ date: string; title: string; rating: number | null; type: string }>;
  avgRating: string | null;
  totalCompleted: number;
}

export default function ProgressPage() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/progress")
      .then(async (r) => {
        if (!r.ok) throw new Error("No plan found");
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen">
        <AppNav />
        <main className="mx-auto max-w-6xl px-4 py-12 text-muted">Loading progress...</main>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen">
        <AppNav />
        <main className="mx-auto max-w-lg px-4 py-20 text-center">
          <p className="text-muted">{error || "Complete onboarding to track progress."}</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
        <h1 className="text-3xl font-bold">Progress</h1>

        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard label="Total completed" value={data.totalCompleted} />
          <StatCard
            label="Avg effort rating"
            value={data.avgRating ?? "—"}
            sub="Based on logged session ratings"
          />
        </div>

        <Card>
          <h2 className="text-lg font-semibold">Weekly completion</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeklyProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2a36" />
                <XAxis dataKey="week" stroke="#8b9cb0" fontSize={12} />
                <YAxis stroke="#8b9cb0" fontSize={12} />
                <Tooltip
                  contentStyle={{ background: "#111820", border: "1px solid #1e2a36" }}
                />
                <Bar dataKey="completed" fill="#ff6b2c" name="Completed" radius={[4, 4, 0, 0]} />
                <Bar dataKey="scheduled" fill="#1e2a36" name="Scheduled" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="text-lg font-semibold">By workout type</h2>
            <ul className="mt-4 space-y-3">
              {data.typeBreakdown.map((t) => (
                <li key={t.type} className="flex justify-between text-sm">
                  <span className="capitalize text-muted">{t.type.replace("_", " ")}</span>
                  <span>
                    {t.completed}/{t.scheduled}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">Recent completions</h2>
            <ul className="mt-4 space-y-3">
              {data.completedWorkouts.length === 0 ? (
                <li className="text-sm text-muted">No completed workouts yet.</li>
              ) : (
                data.completedWorkouts.map((w, i) => (
                  <li key={i} className="flex justify-between border-b border-card-border pb-2 text-sm">
                    <div>
                      <p className="font-medium">{w.title}</p>
                      <p className="text-xs text-muted">{w.date}</p>
                    </div>
                    {w.rating && <span className="text-muted">{w.rating}/5</span>}
                  </li>
                ))
              )}
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}
