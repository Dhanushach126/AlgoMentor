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

    // 1. Core totals
    const totalQuestions = await db.question.count({
      where: { userId },
    });

    const totalFavorites = await db.favorite.count({
      where: { userId },
    });

    // 2. Difficulty distribution
    const difficultyGroup = await db.question.groupBy({
      by: ["difficulty"],
      where: { userId },
      _count: {
        _all: true,
      },
    });

    const difficultyDistribution = {
      EASY: 0,
      MEDIUM: 0,
      HARD: 0,
    };

    difficultyGroup.forEach((item) => {
      difficultyDistribution[item.difficulty] = item._count._all;
    });

    // 3. Topic distribution
    const topicGroup = await db.question.groupBy({
      by: ["topic"],
      where: { userId },
      _count: {
        _all: true,
      },
    });

    const topicDistribution = topicGroup.map((item) => ({
      topic: item.topic,
      count: item._count._all,
    }));

    // 4. Recently viewed history
    const recentHistory = await db.history.findMany({
      where: { userId },
      orderBy: { viewedAt: "desc" },
      take: 5,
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

    const recentlyViewed = recentHistory.map((h) => ({
      id: h.question.id,
      title: h.question.title,
      difficulty: h.question.difficulty,
      topic: h.question.topic,
      viewedAt: h.viewedAt,
    }));

    // 5. Learning progress (last 30 entries)
    const progressList = await db.learningProgress.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 30,
    });

    // Compute current streak and weekly progress
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Find today or yesterday's progress for streak
    const activeProgress = progressList.find((p) => {
      const d = new Date(p.date);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === today.getTime() || d.getTime() === yesterday.getTime();
    });

    if (activeProgress) {
      currentStreak = activeProgress.streakCount;
    }

    // Weekly progress (solved in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const weeklyProgress = progressList
      .filter((p) => p.date.getTime() >= sevenDaysAgo.getTime())
      .map((p) => ({
        date: p.date.toLocaleDateString("en-US", { weekday: "short" }),
        count: p.questionsSolvedCount,
      }))
      .reverse();

    // Fill missing days of week with 0s if they don't exist
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const orderedWeekly: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const name = d.toLocaleDateString("en-US", { weekday: "short" });
      const found = weeklyProgress.find((w) => w.date === name);
      orderedWeekly.push({
        day: name,
        solved: found ? found.count : 0,
      });
    }

    return NextResponse.json({
      totalQuestions,
      totalFavorites,
      difficultyDistribution,
      topicDistribution,
      recentlyViewed,
      currentStreak,
      weeklyProgress: orderedWeekly,
      progressHistory: progressList.map((p) => ({
        date: p.date,
        solved: p.questionsSolvedCount,
      })),
    });
  } catch (error: any) {
    console.error("GET Dashboard Data Error:", error);
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 });
  }
}
