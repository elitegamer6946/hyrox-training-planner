import Link from "next/link";
import { getSession } from "@/lib/auth";
import { AppNav, Card } from "@/components/ui";
import { HYROX_STATIONS } from "@/lib/types";

export default async function HomePage() {
  const session = await getSession();

  return (
    <div className="min-h-screen">
      <AppNav userName={session?.user?.name} />

      <main>
        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">
              Race-ready training
            </p>
            <h1 className="text-5xl font-bold leading-tight tracking-tight">
              Train smarter for your next HYROX
            </h1>
            <p className="mt-6 text-lg text-muted">
              Personalized workout plans, progress tracking, and an AI coach that adapts when life
              gets in the way. Built to scale on GCP when you are ready to deploy.
            </p>
            <div className="mt-8 flex gap-4">
              {session ? (
                <Link
                  href="/dashboard"
                  className="rounded-lg bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-hover"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/register"
                    className="rounded-lg bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-hover"
                  >
                    Start Training
                  </Link>
                  <Link
                    href="/auth/login"
                    className="rounded-lg border border-card-border px-6 py-3 font-semibold hover:border-muted"
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="border-t border-card-border bg-card/30 py-16">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-3">
            <Card>
              <h3 className="text-lg font-semibold">Personalized Plans</h3>
              <p className="mt-2 text-sm text-muted">
                Enter your fitness level, race date, and schedule. Get a periodized plan through
                base, build, peak, and taper phases.
              </p>
            </Card>
            <Card>
              <h3 className="text-lg font-semibold">Track Every Session</h3>
              <p className="mt-2 text-sm text-muted">
                Log completions, rate effort, and monitor weekly adherence across runs, strength,
                and HYROX simulations.
              </p>
            </Card>
            <Card>
              <h3 className="text-lg font-semibold">AI HYROX Coach</h3>
              <p className="mt-2 text-sm text-muted">
                Ask about pacing, missed workouts, fatigue, or race strategy. Plans auto-adjust when
                you fall behind.
              </p>
            </Card>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-2xl font-bold">8 Stations. 8 Runs. One Plan.</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {HYROX_STATIONS.map((station) => (
              <span
                key={station}
                className="rounded-full border border-card-border px-4 py-2 text-sm text-muted"
              >
                {station}
              </span>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
