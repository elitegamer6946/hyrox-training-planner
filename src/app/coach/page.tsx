"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AppNav, Button, Card } from "@/components/ui";

interface Message {
  id: string;
  role: string;
  content: string;
  createdAt: string;
}

const SUGGESTIONS = [
  "How am I progressing?",
  "I missed a few workouts — what should I do?",
  "Tips for wall balls and sled push",
  "I'm feeling fatigued this week",
];

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/coach")
      .then((r) => r.json())
      .then((data) => setMessages(data.messages ?? []))
      .finally(() => setInitialLoading(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const userMsg: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.reply) {
      setMessages((prev) => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="mx-auto flex max-w-3xl flex-col px-4 py-10">
        <h1 className="text-3xl font-bold">AI HYROX Coach</h1>
        <p className="mt-1 text-muted">
          Personalized coaching based on your plan, completion history, and race timeline.
          {process.env.NEXT_PUBLIC_GEMINI_ENABLED !== "true" && (
            <span> Running locally with built-in coaching logic.</span>
          )}
        </p>

        <Card className="mt-6 flex min-h-[500px] flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {initialLoading && <p className="text-sm text-muted">Loading conversation...</p>}

            {messages.length === 0 && !initialLoading && (
              <div className="rounded-lg border border-dashed border-card-border p-6 text-center">
                <p className="text-muted">Ask your coach anything about HYROX training.</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => sendMessage(s)}
                      className="rounded-full border border-card-border px-3 py-1.5 text-xs text-muted hover:border-accent hover:text-accent"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                    m.role === "user"
                      ? "bg-accent text-white"
                      : "border border-card-border bg-background"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <p className="text-sm text-muted">Coach is thinking...</p>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="mt-4 flex gap-2 border-t border-card-border pt-4">
            <input
              className="flex-1 rounded-lg border border-card-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about pacing, missed workouts, nutrition..."
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !input.trim()}>
              Send
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
