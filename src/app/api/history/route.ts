import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const historyItems = await db.history.findMany({
      where: { userId },
      orderBy: { viewedAt: "desc" },
      include: {
        question: {
          select: {
            id: true,
            title: true,
            difficulty: true,
            topic: true,
            category: true,
          },
        },
      },
    });

    const mapped = historyItems.map((h) => ({
      id: h.question.id,
      title: h.question.title,
      difficulty: h.question.difficulty,
      topic: h.question.topic,
      category: h.question.category,
      viewedAt: h.viewedAt,
    }));

    return NextResponse.json(mapped);
  } catch (error: any) {
    console.error("GET History Error:", error);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}
