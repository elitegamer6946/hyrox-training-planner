"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { format } from "date-fns";
import { AppNav, Badge, Button, Card } from "@/components/ui";
import type { Exercise } from "@/lib/types";

interface Workout {
  id: string;
  title: string;
  description: string;
  scheduledDate: string;
  workoutType: string;
  estimatedMinutes: number;
  intensity: string;
  completed: boolean;
  exercises: Exercise[];
  weekNumber: number;
}

function WorkoutsContent() {
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("id");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selected, setSelected] = useState<Workout | null>(null);
  const [notes, setNotes] = useState("");
  const [rating, setRating] = useState(4);
  const [completing, setCompleting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/workouts")
      .then((r) => r.json())
      .then((data) => {
        setWorkouts(data.workouts ?? []);
        const initial = (data.workouts ?? []).find((w: Workout) => w.id === selectedId);
        if (initial) setSelected(initial);
      })
      .finally(() => setLoading(false));
  }, [selectedId]);

  async function completeWorkout() {
    if (!selected) return;
    setCompleting(true);

    await fetch(`/api/workouts/${selected.id}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes, rating }),
    });

    const updated = { ...selected, completed: true };
    setSelected(updated);
    setWorkouts((prev) => prev.map((w) => (w.id === selected.id ? updated : w)));
    setCompleting(false);
  }

  if (loading) {
    return <p className="text-muted">Loading workouts...</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1 max-h-[70vh] overflow-y-auto">
        <h2 className="font-semibold">All workouts</h2>
        <ul className="mt-4 space-y-2">
          {workouts.map((w) => (
            <li key={w.id}>
              <button
                onClick={() => setSelected(w)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  selected?.id === w.id
                    ? "border-accent bg-accent/10"
                    : "border-card-border hover:border-muted"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm">{w.title}</span>
                  {w.completed && <Badge tone="success">Done</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted">
                  Week {w.weekNumber} · {format(new Date(w.scheduledDate), "MMM d")}
                </p>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="lg:col-span-2">
        {selected ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold">{selected.title}</h2>
              <Badge tone="accent">{selected.workoutType.replace("_", " ")}</Badge>
              <Badge>{selected.intensity}</Badge>
            </div>
            <p className="mt-2 text-muted">{selected.description}</p>
            <p className="mt-1 text-sm text-muted">
              {format(new Date(selected.scheduledDate), "EEEE, MMM d")} · ~
              {selected.estimatedMinutes} minutes
            </p>

            <div className="mt-6 space-y-3">
              <h3 className="font-semibold">Exercises</h3>
              {selected.exercises.map((ex, i) => (
                <div key={i} className="rounded-lg border border-card-border p-4">
                  <p className="font-medium">{ex.name}</p>
                  <p className="text-sm text-muted">
                    {[
                      ex.sets && `${ex.sets} sets`,
                      ex.reps && `${ex.reps} reps`,
                      ex.duration,
                      ex.distance,
                      ex.notes,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              ))}
            </div>

            {!selected.completed && (
              <div className="mt-8 space-y-4 border-t border-card-border pt-6">
                <label className="block text-sm text-muted">
                  Session notes
                  <textarea
                    className="mt-1 w-full rounded-lg border border-card-border bg-background px-3 py-2 text-sm"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="How did it feel?"
                  />
                </label>
                <label className="block text-sm text-muted">
                  Effort rating (1-5)
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="mt-1 w-full"
                  />
                  <span className="text-foreground">{rating}/5</span>
                </label>
                <Button onClick={completeWorkout} disabled={completing}>
                  {completing ? "Saving..." : "Mark complete"}
                </Button>
              </div>
            )}

            {selected.completed && (
              <p className="mt-6 text-success font-medium">Workout completed — great work.</p>
            )}
          </>
        ) : (
          <p className="text-muted">Select a workout to view details.</p>
        )}
      </Card>
    </div>
  );
}

export default function WorkoutsPage() {
  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="mb-6 text-3xl font-bold">Workouts</h1>
        <Suspense fallback={<p className="text-muted">Loading...</p>}>
          <WorkoutsContent />
        </Suspense>
      </main>
    </div>
  );
}
