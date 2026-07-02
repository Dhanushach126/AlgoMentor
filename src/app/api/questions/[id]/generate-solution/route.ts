import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const questionId = params.id;
    const { language, approach } = await req.json();

    if (!language) {
      return NextResponse.json({ error: "Language is required" }, { status: 400 });
    }

    const targetApproach = approach || "OPTIMAL";

    // Verify question ownership
    const question = await db.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    if (question.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Call Groq to generate code for this specific language & approach
    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return NextResponse.json({ error: "Groq API key is not configured" }, { status: 500 });
    }

    const targetLanguage = language.trim();

    const systemPrompt = `You are AlgoMentor, an elite Data Structures and Algorithms (DSA) tutor.
Your goal is to generate a production-quality, clean, optimized, and fully-commented code solution for the given DSA question in the target programming language: ${targetLanguage}, specifically implementing the requested approach: ${targetApproach}.
You must return your response in valid, well-formed JSON matching the specified JSON schema.

Do not write any markdown outside the JSON block. Do not write explanation text outside the JSON. Return only the JSON object.

JSON Schema format:
{
  "language": "${targetLanguage.toLowerCase()}",
  "approach": "${targetApproach}",
  "code": "Clean, fully-commented code in ${targetLanguage} implementing the ${targetApproach} approach",
  "comments": "Detailed comments explaining key logic decisions in the code",
  "explanation": "Brief ${targetLanguage}-specific implementation tips for this approach",
  "complexity": "Time: O(...), Space: O(...)",
  "sampleOutput": "Sample output details"
}`;

    const problemContext = `
Title: ${question.title}
Difficulty: ${question.difficulty}
Category: ${question.category}
Topic: ${question.topic}
Constraints: ${question.constraints.join("\n")}
Input Format: ${question.inputFormat}
Output Format: ${question.outputFormat}
Problem Statement:
${question.problemStatement}
`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate the solution for the following question in ${targetLanguage} using the ${targetApproach} approach:\n\n${problemContext}` },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: `Groq API Error: ${errorText}` }, { status: response.status });
    }

    const result = await response.json();
    const solutionData = JSON.parse(result.choices[0].message.content);

    // Save the new solution to the database
    const savedSolution = await db.solution.create({
      data: {
        questionId,
        language: targetLanguage.toLowerCase(),
        approach: targetApproach,
        code: solutionData.code,
        comments: solutionData.comments || "",
        explanation: solutionData.explanation || "",
        complexity: solutionData.complexity || "",
        sampleOutput: solutionData.sampleOutput || "",
      },
    });

    return NextResponse.json(savedSolution);
  } catch (error: any) {
    console.error("On-demand solution generation error:", error);
    return NextResponse.json({ error: "Failed to generate solution" }, { status: 500 });
  }
}
