"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  Sparkles, 
  Globe, 
  Clipboard, 
  ArrowLeft,
  ChevronRight,
  BrainCircuit,
  Loader2
} from "lucide-react";

export default function NewQuestionPage() {
  const { status } = useSession();
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [manualText, setManualText] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("python");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Custom loader messages to simulate deconstruction steps
  const [loadingStep, setLoadingStep] = useState(0);
  const loadingSteps = [
    "Contacting Groq AI cluster...",
    "Parsing problem source details & title...",
    "Deconstructing requirements & constraints...",
    "Identifying core patterns (Sliding Window, DFS, etc.)...",
    "Simulating step-by-step dry run tables...",
    "Generating multi-language code snippets (C++, Python, Rust, Go)...",
    "Structuring revision notes & follow-up interview questions...",
    "Saving final parsed schema to library..."
  ];

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingSteps.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!url && !manualText) {
      setError("Please provide a coding platform URL or copy-paste a problem description.");
      return;
    }

    setLoading(true);
    setLoadingStep(0);

    try {
      // 1. Ask AI to analyze
      const analyzeRes = await fetch("/api/questions/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: manualText, url, language: targetLanguage }),
      });

      const parsedJSON = await analyzeRes.json();
      if (!analyzeRes.ok) {
        throw new Error(parsedJSON.error || "Analysis failed");
      }

      // Add URL parameter to the object so it saves to the db
      if (url) parsedJSON.url = url;

      // 2. Save the analyzed question to database
      const saveRes = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedJSON),
      });

      const savedQuestion = await saveRes.json();
      if (!saveRes.ok) {
        throw new Error(savedQuestion.error || "Failed to save question to library");
      }

      // 3. Redirect to details
      router.push(`/questions/${savedQuestion.id}`);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during deconstruction.");
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[70vh]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 w-full flex-1 flex flex-col justify-center relative">
      {/* Visual background shape */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -z-10 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />

      {loading ? (
        /* AI Thinking Loading Screen */
        <div className="glass-card rounded-xl p-8 sm:p-12 text-center space-y-6 flex flex-col items-center justify-center max-w-xl mx-auto shadow-2xl border-white/10 animate-pulse-slow">
          <div className="relative flex items-center justify-center">
            <div className="absolute h-20 w-20 rounded-full border border-emerald-500/30 animate-ping" />
            <div className="h-16 w-16 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <BrainCircuit className="h-9 w-9 animate-spin duration-1000" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white tracking-tight">AI DSA Mentor Thinking...</h3>
            <p className="text-zinc-400 text-sm max-w-sm mx-auto h-12 flex items-center justify-center">
              {loadingSteps[loadingStep]}
            </p>
          </div>

          <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-700" 
              style={{ width: `${((loadingStep + 1) / loadingSteps.length) * 100}%` }}
            />
          </div>
        </div>
      ) : (
        /* Standard Form Layout */
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => router.back()}
              className="rounded-lg border border-white/5 bg-zinc-900/50 p-2 text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-white">Import DSA Challenge</h1>
              <p className="text-sm text-zinc-400">Let AI deconstruct structural edge cases and logic paths for you.</p>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Platform URL Import */}
            <div className="glass-card rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Globe className="h-4 w-4 text-emerald-400" />
                Import from Coding Platform URL
              </h3>
              <div>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://leetcode.com/problems/two-sum/"
                  className="block w-full rounded-lg border border-white/10 bg-zinc-950/50 py-3 px-4 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                />
                <span className="block text-2xs text-zinc-500 mt-2 font-medium">
                  Supported platforms: LeetCode, HackerRank, CodeChef, Codeforces.
                </span>
              </div>
            </div>

            <div className="relative flex justify-center text-xs uppercase my-2">
              <span className="bg-background px-4 text-zinc-500 font-semibold tracking-wider">Or</span>
            </div>

            {/* Manual Copy Paste */}
            <div className="glass-card rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Clipboard className="h-4 w-4 text-emerald-400" />
                Paste Problem Statement Manually
              </h3>
              <div>
                <textarea
                  rows={8}
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="Paste the problem description, constraints, and sample inputs/outputs here..."
                  className="block w-full rounded-lg border border-white/10 bg-zinc-950/50 py-3 px-4 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                />
              </div>
            </div>

            {/* Target Language Selection */}
            <div className="glass-card rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-emerald-400" />
                Select Target Programming Language
              </h3>
              <div>
                <select
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="block w-full rounded-lg border border-white/10 bg-zinc-950/50 py-3 px-4 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all cursor-pointer"
                >
                  <option value="python">Python 3 (Pypy 3)</option>
                  <option value="java">Java (7/8/15)</option>
                  <option value="cpp">C++ (11/14/20)</option>
                  <option value="c">C</option>
                  <option value="csharp">C#</option>
                  <option value="javascript">JavaScript (Node.js)</option>
                  <option value="typescript">TypeScript</option>
                  <option value="go">Go</option>
                  <option value="rust">Rust</option>
                  <option value="kotlin">Kotlin</option>
                  <option value="swift">Swift</option>
                  <option value="ruby">Ruby</option>
                  <option value="scala">Scala</option>
                  <option value="php">PHP</option>
                  <option value="haskell">Haskell</option>
                  <option value="erlang">Erlang</option>
                  <option value="clojure">Clojure</option>
                  <option value="julia">Julia</option>
                  <option value="lua">Lua</option>
                  <option value="perl">Perl</option>
                  <option value="objectivec">Objective-C</option>
                  <option value="r">R</option>
                </select>
                <span className="block text-2xs text-zinc-500 mt-2 font-medium">
                  The AI mentor will generate optimized solutions, dry-runs, and syntax tips tailored specifically for this language.
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-3 text-base font-bold text-background hover:bg-emerald-400 hover:scale-[1.01] active:scale-99 transition-all duration-200 shadow-xl shadow-emerald-500/10"
            >
              <Sparkles className="h-5 w-5 fill-current" />
              Deconstruct with AI Tutor
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
