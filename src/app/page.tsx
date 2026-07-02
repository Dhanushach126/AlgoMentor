"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { 
  Zap, 
  Code, 
  Activity, 
  HelpCircle, 
  ChevronRight, 
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Award
} from "lucide-react";

export default function LandingPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<"brute" | "optimal">("optimal");

  return (
    <div className="relative isolate overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div 
          className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-emerald-500 to-blue-600 opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72rem]"
          style={{
            clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)'
          }}
        />
      </div>

      {/* Hero Section */}
      <div className="mx-auto max-w-7xl px-6 pt-16 pb-24 sm:pt-24 lg:px-8 flex flex-col items-center text-center">
        <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-xs sm:text-sm text-emerald-400 font-semibold mb-8 backdrop-blur-md">
          <Zap className="h-4 w-4" />
          <span>Empowered by Llama-3.3 on Groq API</span>
        </div>

        <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
          Don't just memorize solutions.<br />
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-blue-500 bg-clip-text text-transparent">
            Understand the intuition.
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-base sm:text-lg lg:text-xl text-zinc-400">
          AlgoMentor is an AI-powered DSA tutor that dissects coding challenges into interactive, interview-focused micro-lessons with step-by-step dry runs, brute-to-optimal comparisons, and multi-language clean code.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href={session ? "/dashboard" : "/auth/signup"}
            className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-base font-semibold text-background hover:bg-emerald-400 hover:scale-105 active:scale-95 transition-all duration-200 shadow-lg shadow-emerald-500/15"
          >
            {session ? "Go to Dashboard" : "Get Started for Free"}
            <ArrowRight className="h-5 w-5" />
          </Link>
          <a
            href="#demo"
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-900/40 px-6 py-3 text-base font-medium text-zinc-300 hover:bg-zinc-800/80 hover:text-zinc-200 transition-all duration-200"
          >
            See Interactive Mockup
          </a>
        </div>
      </div>

      {/* Interactive Mockup Demo Section */}
      <div id="demo" className="mx-auto max-w-7xl px-6 py-12 lg:px-8 scroll-mt-16">
        <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-1 sm:p-2 backdrop-blur-md shadow-2xl">
          <div className="rounded-lg border border-white/5 bg-zinc-900/30 overflow-hidden">
            {/* Header bar */}
            <div className="flex h-12 items-center justify-between border-b border-white/5 bg-zinc-950 px-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-500" />
                <span className="h-3 w-3 rounded-full bg-amber-500" />
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="ml-2 text-xs font-semibold text-zinc-500 tracking-wider">PREVIEW WIDGET</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-2xs font-semibold text-amber-400 border border-amber-500/25">Medium</span>
                <span className="text-zinc-500 text-xs font-medium">Topic: Two Pointers</span>
              </div>
            </div>

            {/* Content Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/5">
              {/* Question Statement */}
              <div className="lg:col-span-5 p-6 space-y-4">
                <h3 className="text-lg font-bold text-white">Container With Most Water</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Given <code className="rounded bg-white/5 px-1 py-0.5 text-zinc-200">n</code> non-negative integers representing an elevation map, find two lines that together with the x-axis form a container, such that the container contains the most water.
                </p>
                <div className="rounded-lg bg-zinc-950 p-4 border border-white/5 text-xs space-y-2">
                  <div className="font-semibold text-zinc-400">Example Input:</div>
                  <code className="text-emerald-400">height = [1,8,6,2,5,4,8,3,7]</code>
                  <div className="font-semibold text-zinc-400 pt-2">Expected Output:</div>
                  <code className="text-emerald-400">49</code>
                </div>
              </div>

              {/* Approach Compare & Output */}
              <div className="lg:col-span-7 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex border-b border-white/5 pb-3 mb-4 gap-2">
                    <button
                      onClick={() => setActiveTab("brute")}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                        activeTab === "brute"
                          ? "bg-zinc-800 text-white border border-white/10"
                          : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      Brute Force
                    </button>
                    <button
                      onClick={() => setActiveTab("optimal")}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                        activeTab === "optimal"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      Optimal Approach (Two Pointers)
                    </button>
                  </div>

                  {activeTab === "brute" ? (
                    <div className="space-y-3 text-sm">
                      <p className="text-zinc-400">Calculate area for every possible pair of lines and keep track of the maximum.</p>
                      <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="rounded-lg bg-zinc-950/60 p-3 border border-white/5">
                          <span className="block text-2xs text-zinc-500 font-semibold uppercase">Time Complexity</span>
                          <span className="text-rose-400 font-semibold text-base">O(N²)</span>
                        </div>
                        <div className="rounded-lg bg-zinc-950/60 p-3 border border-white/5">
                          <span className="block text-2xs text-zinc-500 font-semibold uppercase">Space Complexity</span>
                          <span className="text-emerald-400 font-semibold text-base">O(1)</span>
                        </div>
                      </div>
                      <p className="text-xs text-rose-400/80 italic pt-2">⚠️ Not scalable: leads to Time Limit Exceeded (TLE) on large test suites.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 text-sm">
                      <p className="text-zinc-400">Initialize two pointers at both ends. Move the pointer pointing to the shorter line inward to maximize width height potential.</p>
                      <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="rounded-lg bg-zinc-950/60 p-3 border border-white/5">
                          <span className="block text-2xs text-zinc-500 font-semibold uppercase">Time Complexity</span>
                          <span className="text-emerald-400 font-semibold text-base">O(N)</span>
                        </div>
                        <div className="rounded-lg bg-zinc-950/60 p-3 border border-white/5">
                          <span className="block text-2xs text-zinc-500 font-semibold uppercase">Space Complexity</span>
                          <span className="text-emerald-400 font-semibold text-base">O(1)</span>
                        </div>
                      </div>
                      <p className="text-xs text-emerald-400/80 italic pt-2">✔️ Optimal: visits each element exactly once with no auxiliary memory allocations.</p>
                    </div>
                  )}
                </div>

                <div className="mt-6 border-t border-white/5 pt-4 text-xs flex justify-between items-center text-zinc-500">
                  <span>Code languages supported: 8 platforms</span>
                  <Link 
                    href={session ? "/dashboard" : "/auth/signup"} 
                    className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold"
                  >
                    Try it with your own question
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28 lg:px-8 border-t border-white/5">
        <div className="mx-auto max-w-3xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Features Tailored for Conceptual DSA Learning
          </h2>
          <p className="mt-4 text-zinc-400">
            AlgoMentor moves away from standard solutions and focuses on teaching you the step-by-step logic needed to pass technical job interviews.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="glass-card rounded-xl p-6 hover:border-emerald-500/20 hover:bg-white/5 transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 mb-4">
              <Activity className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Step-by-Step Dry Runs</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Interactive trace logs showing variables, stack, and pointer changes at every single index execution.
            </p>
          </div>

          <div className="glass-card rounded-xl p-6 hover:border-emerald-500/20 hover:bg-white/5 transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 mb-4">
              <Code className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">8 Programming Languages</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Generate comments and optimized code in Java, Python, C++, Go, TypeScript, JavaScript, C#, and Rust.
            </p>
          </div>

          <div className="glass-card rounded-xl p-6 hover:border-emerald-500/20 hover:bg-white/5 transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 mb-4">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Revision-Ready Notes</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Concise revision cards highlighting memory tricks, mathematical formulas, and common code syntax mistakes.
            </p>
          </div>

          <div className="glass-card rounded-xl p-6 hover:border-emerald-500/20 hover:bg-white/5 transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 mb-4">
              <HelpCircle className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Mock Interview Helper</h3>
            <p className="mt-2 text-sm text-zinc-400">
              AI-generated interviewer questions and smart tips on how to handle follow-up constraints during interviews.
            </p>
          </div>

          <div className="glass-card rounded-xl p-6 hover:border-emerald-500/20 hover:bg-white/5 transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 mb-4">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Platform Imports</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Paste URLs directly from LeetCode, HackerRank, CodeChef, and Codeforces for direct, automated AI mapping.
            </p>
          </div>

          <div className="glass-card rounded-xl p-6 hover:border-emerald-500/20 hover:bg-white/5 transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 mb-4">
              <Award className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Analytics & Progress</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Keep track of daily streaks, solved categories, difficulty metrics, and maintain a searchable code library.
            </p>
          </div>
        </div>
      </div>

      {/* Decorative background bottom blur */}
      <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]" aria-hidden="true">
        <div 
          className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36rem] -translate-x-1/2 bg-gradient-to-tr from-emerald-500 to-teal-400 opacity-15 sm:left-[calc(50%+36rem)] sm:w-[72rem]"
          style={{
            clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)'
          }}
        />
      </div>
    </div>
  );
}
