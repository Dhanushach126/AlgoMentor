import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// Helper to update learning streak when a new question is solved/saved
async function updateStreak(userId: string) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Check if progress already exists for today
    const todayProgress = await db.learningProgress.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });

    if (todayProgress) {
      await db.learningProgress.update({
        where: { id: todayProgress.id },
        data: {
          questionsSolvedCount: {
            increment: 1,
          },
        },
      });
      return;
    }

    // Check yesterday's progress to carry over streak
    const yesterdayProgress = await db.learningProgress.findUnique({
      where: {
        userId_date: {
          userId,
          date: yesterday,
        },
      },
    });

    const newStreak = yesterdayProgress ? yesterdayProgress.streakCount + 1 : 1;

    await db.learningProgress.create({
      data: {
        userId,
        date: today,
        questionsSolvedCount: 1,
        streakCount: newStreak,
      },
    });
  } catch (error) {
    console.error("Failed to update streak:", error);
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const difficulty = searchParams.get("difficulty");
    const tag = searchParams.get("tag");
    const topic = searchParams.get("topic");

    const whereClause: any = {
      userId: (session.user as any).id,
    };

    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { topic: { contains: search, mode: "insensitive" } },
        { problemStatement: { contains: search, mode: "insensitive" } },
      ];
    }

    if (difficulty && ["EASY", "MEDIUM", "HARD"].includes(difficulty)) {
      whereClause.difficulty = difficulty;
    }

    if (tag) {
      whereClause.tags = {
        some: {
          name: { equals: tag, mode: "insensitive" },
        },
      };
    }

    if (topic) {
      whereClause.topic = { equals: topic, mode: "insensitive" };
    }

    const questions = await db.question.findMany({
      where: whereClause,
      include: {
        tags: true,
        favorites: {
          where: { userId: (session.user as any).id }
        }
      },
      orderBy: { createdAt: "desc" },
    });

    // Map favorites to a simple boolean key for frontend convenience
    const mappedQuestions = questions.map((q) => ({
      ...q,
      isFavorite: q.favorites.length > 0,
      favorites: undefined, // remove from payload
    }));

    return NextResponse.json(mappedQuestions);
  } catch (error: any) {
    console.error("GET Questions Error:", error);
    return NextResponse.json({ error: "Failed to fetch questions" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await req.json();

    const {
      title,
      difficulty,
      category,
      topic,
      pattern,
      conceptsRequired,
      interviewFrequency,
      companyTags,
      constraints,
      inputFormat,
      outputFormat,
      problemStatement,
      url,
      approaches,
      solutions,
      revisionNotes,
      interviewQAs,
    } = body;

    if (!title || !difficulty || !problemStatement) {
      return NextResponse.json({ error: "Missing required question fields" }, { status: 400 });
    }

    // Connect or create tags. We collect category, topic, pattern, and any other tags.
    const rawTags = Array.from(new Set([category, topic, pattern].filter(Boolean)));
    const tagConnectOrCreate = rawTags.map((t) => ({
      where: { name: t },
      create: { name: t },
    }));

    // Create the full question tree
    const newQuestion = await db.question.create({
      data: {
        userId,
        title,
        difficulty,
        category: category || "Uncategorized",
        topic: topic || "General",
        pattern: pattern || "None",
        conceptsRequired: conceptsRequired || [],
        interviewFrequency: Number(interviewFrequency) || 0,
        companyTags: companyTags || [],
        constraints: constraints || [],
        inputFormat: inputFormat || "",
        outputFormat: outputFormat || "",
        problemStatement,
        url: url || null,
        tags: {
          connectOrCreate: tagConnectOrCreate,
        },
        approaches: {
          create: [
            ...(approaches?.bruteForce ? [{
              type: "BRUTE_FORCE" as const,
              logic: approaches.bruteForce.logic || "",
              steps: approaches.bruteForce.steps || [],
              advantages: approaches.bruteForce.advantages || [],
              limitations: approaches.bruteForce.limitations || [],
              timeComplexity: approaches.bruteForce.timeComplexity || "N/A",
              spaceComplexity: approaches.bruteForce.spaceComplexity || "N/A",
              explanation: approaches.bruteForce.explanation || "",
            }] : []),
            ...(approaches?.betterApproach ? [{
              type: "BETTER" as const,
              logic: approaches.betterApproach.logic || "",
              steps: approaches.betterApproach.steps || [],
              advantages: approaches.betterApproach.advantages || [],
              limitations: approaches.betterApproach.limitations || [],
              timeComplexity: approaches.betterApproach.timeComplexity || "N/A",
              spaceComplexity: approaches.betterApproach.spaceComplexity || "N/A",
              explanation: approaches.betterApproach.explanation || "",
            }] : []),
            ...(approaches?.optimalApproach ? [{
              type: "OPTIMAL" as const,
              logic: approaches.optimalApproach.logic || "",
              steps: approaches.optimalApproach.steps || [],
              advantages: approaches.optimalApproach.advantages || [],
              limitations: approaches.optimalApproach.limitations || [],
              timeComplexity: approaches.optimalApproach.timeComplexity || "N/A",
              spaceComplexity: approaches.optimalApproach.spaceComplexity || "N/A",
              explanation: approaches.optimalApproach.explanation || "",
            }] : []),
          ],
        },
        solutions: {
          create: (solutions || []).map((s: any) => ({
            language: s.language,
            approach: s.approach || "OPTIMAL",
            code: s.code,
            comments: s.comments || "",
            explanation: s.explanation || "",
            complexity: s.complexity || "",
            sampleOutput: s.sampleOutput || "",
          })),
        },
        interviewQAs: {
          create: (interviewQAs || []).map((qa: any) => ({
            q: qa.question,
            a: qa.answer,
          })),
        },
        revisionNotes: {
          create: revisionNotes ? {
            keyPattern: revisionNotes.keyPattern || "",
            importantFormula: revisionNotes.importantFormula || "",
            commonMistakes: revisionNotes.commonMistakes || [],
            interviewTips: revisionNotes.interviewTips || [],
            memoryTricks: revisionNotes.memoryTricks || [],
          } : undefined,
        },
      },
    });

    // Update progress stats and streak
    await updateStreak(userId);

    return NextResponse.json(newQuestion);
  } catch (error: any) {
    console.error("Save question error:", error);
    return NextResponse.json({ error: "Failed to save question" }, { status: 500 });
  }
}
