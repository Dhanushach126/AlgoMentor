import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// Record viewing event in history
async function addToHistory(userId: string, questionId: string) {
  try {
    // Keep history lean: if there's already a view event for this question, we can delete the old one or update it
    const existing = await db.history.findFirst({
      where: { userId, questionId },
    });

    if (existing) {
      await db.history.update({
        where: { id: existing.id },
        data: { viewedAt: new Date() },
      });
    } else {
      await db.history.create({
        data: { userId, questionId },
      });
    }
  } catch (error) {
    console.error("History recording failed:", error);
  }
}

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const questionId = params.id;

    const question = await db.question.findUnique({
      where: { id: questionId },
      include: {
        solutions: true,
        approaches: true,
        revisionNotes: true,
        tags: true,
        favorites: {
          where: { userId },
        },
        interviewQAs: true,
      },
    });

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    if (question.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Add to history
    await addToHistory(userId, questionId);

    const isFavorite = question.favorites.length > 0;

    return NextResponse.json({
      ...question,
      isFavorite,
      favorites: undefined,
    });
  } catch (error: any) {
    console.error("GET Question Error:", error);
    return NextResponse.json({ error: "Failed to fetch question" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const questionId = params.id;

    const question = await db.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    if (question.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.question.delete({
      where: { id: questionId },
    });

    return NextResponse.json({ message: "Question deleted successfully" });
  } catch (error: any) {
    console.error("DELETE Question Error:", error);
    return NextResponse.json({ error: "Failed to delete question" }, { status: 500 });
  }
}
