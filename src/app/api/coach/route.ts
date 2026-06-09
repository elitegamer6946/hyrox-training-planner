import { NextResponse } from "next/server";
import { getUserId } from "@/lib/get-user-id";
import { getCoachResponse } from "@/lib/ai-coach";
import { prisma } from "@/lib/db";
import { coachMessageSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const messages = await prisma.coachMessage.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = coachMessageSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const reply = await getCoachResponse(userId, parsed.data.message);
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "Coach request failed" }, { status: 500 });
  }
}
