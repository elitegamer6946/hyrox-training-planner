import Link from "next/link";
import { ReactNode } from "react";

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
}) {
  const variants = {
    primary: "bg-accent hover:bg-accent-hover text-white",
    secondary: "bg-card border border-card-border hover:border-muted text-foreground",
    ghost: "hover:bg-card text-muted hover:text-foreground",
  };

  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-card-border bg-card p-6 ${className}`}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "default",
}: {
  children: ReactNode;
  tone?: "default" | "success" | "warning" | "accent";
}) {
  const tones = {
    default: "bg-card-border text-foreground",
    success: "bg-success/20 text-success",
    warning: "bg-warning/20 text-warning",
    accent: "bg-accent/20 text-accent",
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Input({
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm text-muted">{label}</span>}
      <input
        className="w-full rounded-lg border border-card-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
        {...props}
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </label>
  );
}

export function Select({
  label,
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm text-muted">{label}</span>}
      <select
        className="w-full rounded-lg border border-card-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </label>
  );
}

export function Textarea({
  label,
  error,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm text-muted">{label}</span>}
      <textarea
        className="w-full rounded-lg border border-card-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent min-h-[100px]"
        {...props}
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </label>
  );
}

export function AppNav({ userName }: { userName?: string | null }) {
  return (
    <header className="border-b border-card-border bg-card/50 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight">
          HYROX<span className="text-accent">PLAN</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {userName ? (
            <>
              <Link href="/dashboard" className="text-muted hover:text-foreground">
                Dashboard
              </Link>
              <Link href="/workouts" className="text-muted hover:text-foreground">
                Workouts
              </Link>
              <Link href="/progress" className="text-muted hover:text-foreground">
                Progress
              </Link>
              <Link href="/coach" className="text-muted hover:text-foreground">
                AI Coach
              </Link>
              <span className="text-muted">{userName}</span>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="text-muted hover:text-foreground">
                Log in
              </Link>
              <Link
                href="/auth/register"
                className="rounded-lg bg-accent px-3 py-1.5 font-semibold text-white hover:bg-accent-hover"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <Card>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </Card>
  );
}
