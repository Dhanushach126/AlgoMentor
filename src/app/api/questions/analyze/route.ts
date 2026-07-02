import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const rateLimit = await checkRateLimit(userId, "/api/questions/analyze", 20);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Daily limit reached. You can only deconstruct up to 20 questions per day." },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": "20",
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }

    const { input, url, language } = await req.json();
    if (!input && !url) {
      return NextResponse.json({ error: "Input or URL is required" }, { status: 400 });
    }
    const targetLanguage = language || "python";

    let problemText = input || "";

    // If it's a URL, we attempt to fetch the page content and strip HTML to help the LLM, 
    // but the LLM also has pre-trained knowledge of standard DSA problems.
    if (url) {
      try {
        const fetchRes = await fetch(url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
          }
        });
        if (fetchRes.ok) {
          const html = await fetchRes.text();
          // Extract basic description / title using regex or pass the first 5000 chars of page text
          const titleMatch = html.match(/<title>(.*?)<\/title>/i);
          const pageTitle = titleMatch ? titleMatch[1] : "";
          
          // Strip basic scripts, styles, HTML tags
          const bodyText = html
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
            .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .substring(0, 4000);

          problemText = `Problem Source URL: ${url}\nPage Title: ${pageTitle}\nScraped Page Text:\n${bodyText}\n\n${problemText}`;
        }
      } catch (err) {
        console.error("Failed to scrape URL, fallback to parsing URL name:", err);
        problemText = `Problem Source URL: ${url}\n\n${problemText}`;
      }
    }

    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return NextResponse.json({ error: "Groq API key is not configured" }, { status: 500 });
    }

    const systemPrompt = `You are AlgoMentor, an elite Data Structures and Algorithms (DSA) tutor.
Your goal is to explain the submitted DSA question comprehensively.
You must return your response in valid, well-formed JSON matching the specified JSON schema.

IMPORTANT: In the "solutions" array, you MUST generate a separate solution object for each of the approaches provided (BRUTE_FORCE, BETTER (if applicable), and OPTIMAL) in the requested language: ${targetLanguage}.
IMPORTANT: In the "interviewQAs" array, you MUST generate at least 5 to 8 distinct, high-quality, and comprehensive interview questions and answers covering edge cases, time/space complexity trade-offs, alternative algorithms/data structures, and typical interviewer follow-ups related to this problem. Do not output just one question.
IMPORTANT: In each approach (bruteForce, betterApproach, optimalApproach), the 'steps' array must be a highly detailed, step-by-step walkthrough of the algorithm. It must NOT contain generic summaries, placeholders (like '...'), or lazy descriptions. Each step should be actionable, clear, and explain exactly what variable is updated, what condition is checked, and how the algorithm terminates. It must be written in a way that a beginner can easily understand and manually dry-run the logic. Provide at least 4 to 8 detailed steps depending on the complexity of the approach.

Do not write any markdown outside the JSON block. Do not write explanation text outside the JSON. Return only the JSON object.

JSON Schema format:
{
  "title": "Title of the problem",
  "difficulty": "EASY" or "MEDIUM" or "HARD",
  "category": "e.g., Arrays, Dynamic Programming, Graphs",
  "topic": "e.g., Two Pointers, Memoization, DFS",
  "pattern": "e.g., Sliding Window, Graph Coloring",
  "conceptsRequired": ["concept 1", "concept 2"],
  "interviewFrequency": 85, // number from 0 to 100 representing how often this is asked in FAANG/top interviews
  "companyTags": ["Google", "Meta", "Amazon"],
  "constraints": ["Constraint 1 (e.g. 1 <= nums.length <= 10^5)"],
  "inputFormat": "Description of the inputs",
  "outputFormat": "Description of the output",
  "problemStatement": "Detailed description of the problem",
  "explanation": {
    "problemSummary": "Beginner-friendly explanation of what the problem is asking",
    "givenInformation": "What parameters and input data we have",
    "expectedOutput": "What value or structure we need to return",
    "keyObservations": ["Observation 1", "Observation 2"],
    "edgeCases": ["Edge case 1 (e.g. empty array)", "Edge case 2"]
  },
  "examples": [
    {
      "input": "nums = [2,7,11,15], target = 9",
      "output": "[0,1]",
      "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1].",
      "isEdgeCase": false
    }
  ],
  "dryRun": [
    {
      "index": 0,
      "value": "Value or state details",
      "dataStructureState": "State of stack/map/pointers",
      "decision": "Action taken in this step",
      "nextStep": "Where we go next"
    }
  ],
  "approaches": {
    "bruteForce": {
      "logic": "Detailed brute force logic description",
      "steps": [
        "Step 1: Initialize variables (e.g. max_val = -1) and pointers (e.g. i = 0).",
        "Step 2: Start outer loop iteration (e.g. from i = 0 to N-1).",
        "Step 3: Start inner loop iteration (e.g. from j = i+1 to N-1).",
        "Step 4: Check if current condition is met (e.g. if nums[i] + nums[j] == target).",
        "Step 5: Perform calculation or update state (e.g. update max_val with nums[i] * nums[j]).",
        "Step 6: Return the final result or state (e.g. return max_val)."
      ],
      "advantages": ["Advantage 1"],
      "limitations": ["Limitation 1"],
      "timeComplexity": "O(N^2)",
      "spaceComplexity": "O(1)",
      "explanation": "Why this complexity arises"
    },
    "betterApproach": {
      "logic": "Better approach logic description (if none, describe sorting or preprocessing)",
      "steps": [
        "Step 1: Sort the input array in ascending order to enable binary search or two pointers.",
        "Step 2: Initialize variables or bounds (e.g. left = 0, right = N-1).",
        "Step 3: Iterate through elements using a loop and binary search for target complement.",
        "Step 4: If found, process results, otherwise update search range.",
        "Step 5: Return result."
      ],
      "advantages": ["Advantage 1"],
      "limitations": ["Limitation 1"],
      "timeComplexity": "O(N log N)",
      "spaceComplexity": "O(N)",
      "explanation": "Why this complexity arises"
    },
    "optimalApproach": {
      "logic": "Optimal approach logic description",
      "steps": [
        "Step 1: Initialize auxiliary data structure (e.g. an empty hash map to store seen values and indices).",
        "Step 2: Loop through the input list index-by-index (e.g. i from 0 to N-1).",
        "Step 3: Calculate the required complement for current element (e.g. complement = target - nums[i]).",
        "Step 4: Search complement in the hash map. If map contains complement, return [map[complement], i] immediately.",
        "Step 5: If not found, insert current element and its index into the map (e.g. map[nums[i]] = i).",
        "Step 6: Return empty or failure value if loop completes without finding a solution."
      ],
      "advantages": ["Advantage 1"],
      "limitations": ["Limitation 1"],
      "timeComplexity": "O(N)",
      "spaceComplexity": "O(N)",
      "explanation": "Why this complexity arises"
    }
  },
  "solutions": [
    {
      "language": "${targetLanguage.toLowerCase()}",
      "approach": "BRUTE_FORCE" or "BETTER" or "OPTIMAL",
      "code": "Production-ready, clean, and fully-commented ${targetLanguage} code for this specific approach",
      "comments": "Comments explaining implementation decisions",
      "explanation": "${targetLanguage} specific implementation tips or language features",
      "complexity": "Time: O(...), Space: O(...)",
      "sampleOutput": "Expected output format or value"
    }
  ],
  "interviewQuestions": [
    {
      "question": "Potential interviewer question",
      "followUp": "Follow up question",
      "alternateSolutions": "Alternative approaches to discuss",
      "optimizationDiscussion": "Topics to discuss when optimizer asks for more improvements"
    }
  ],
  "interviewQAs": [
    {
      "question": "Detailed conceptual question asked by the interviewer",
      "answer": "Structured, educational answer suitable for an interview response"
    }
  ],
  "relatedProblems": [
    {
      "title": "Related problem name",
      "difficulty": "EASY" or "MEDIUM" or "HARD",
      "topic": "Topic of the related problem",
      "learningOrder": 1,
      "reason": "Why the user should solve this next"
    }
  ],
  "revisionNotes": {
    "keyPattern": "Central patterns or formula",
    "importantFormula": "e.g., Mid = Left + (Right - Left) / 2",
    "commonMistakes": ["Mistake 1", "Mistake 2"],
    "interviewTips": ["Tip 1", "Tip 2"],
    "memoryTricks": ["Trick 1"]
  }
}`;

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
          { role: "user", content: `Analyze the following DSA question and fill in all data fields in the JSON structure:\n\n${problemText}` },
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
    const parsedData = JSON.parse(result.choices[0].message.content);

    return NextResponse.json(parsedData, {
      headers: {
        "X-RateLimit-Limit": "20",
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    });
  } catch (error: any) {
    console.error("Analysis route error:", error);
    return NextResponse.json({ error: "Failed to analyze question" }, { status: 500 });
  }
}
