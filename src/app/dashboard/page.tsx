"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Plus, 
  Flame, 
  Heart, 
  BookOpen, 
  TrendingUp, 
  Clock, 
  Search,
  Code2, 
  Tag,
  Loader2
} from "lucide-react";

interface DashboardData {
  totalQuestions: number;
  totalFavorites: number;
  difficultyDistribution: {
    EASY: number;
    MEDIUM: number;
    HARD: number;
  };
  topicDistribution: Array<{ topic: string; count: number }>;
  recentlyViewed: Array<{
    id: string;
    title: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    topic: string;
    viewedAt: string;
  }>;
  currentStreak: number;
  weeklyProgress: Array<{ day: string; solved: number }>;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    } else if (status === "authenticated") {
      fetch("/api/dashboard")
        .then((res) => res.json())
        .then((data) => {
          setData(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[70vh]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!data) return null;

  const totalDiff = 
    data.difficultyDistribution.EASY + 
    data.difficultyDistribution.MEDIUM + 
    data.difficultyDistribution.HARD || 1;

  const percentEasy = Math.round((data.difficultyDistribution.EASY / totalDiff) * 100);
  const percentMedium = Math.round((data.difficultyDistribution.MEDIUM / totalDiff) * 100);
  const percentHard = Math.round((data.difficultyDistribution.HARD / totalDiff) * 100);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 w-full">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">
            Welcome, {session?.user?.name || "Learner"} 👋
          </h1>
          <p className="text-zinc-400 mt-1">
            Let's build coding intuition today. Add a new problem or review your favorites.
          </p>
        </div>
        <Link
          href="/questions/new"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-background hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/10 self-start sm:self-center"
        >
          <Plus className="h-5 w-5" />
          Add Question
        </Link>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Solved Card */}
        <div className="glass-card rounded-xl p-6 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Total Saved</span>
            <span className="block text-3xl font-extrabold text-white mt-1">{data.totalQuestions}</span>
          </div>
          <div className="h-12 w-12 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>

        {/* Favorite Card */}
        <div className="glass-card rounded-xl p-6 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Bookmarked Favorites</span>
            <span className="block text-3xl font-extrabold text-white mt-1">{data.totalFavorites}</span>
          </div>
          <div className="h-12 w-12 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <Heart className="h-6 w-6" />
          </div>
        </div>

        {/* Streak Card */}
        <div className="glass-card rounded-xl p-6 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Learning Streak</span>
            <span className="block text-3xl font-extrabold text-amber-400 mt-1 flex items-center gap-2">
              {data.currentStreak} Days
              <Flame className="h-6 w-6 animate-pulse text-amber-500" />
            </span>
          </div>
          <div className="h-12 w-12 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side (Activity and topics) */}
        <div className="lg:col-span-8 space-y-8">
          {/* Weekly Progress */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              Weekly Progress
            </h3>
            <div className="flex justify-between items-end h-32 gap-2 pt-2">
              {data.weeklyProgress.map((w, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full bg-zinc-900 rounded-md h-24 relative flex items-end overflow-hidden">
                    <div 
                      className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-md transition-all duration-500"
                      style={{ height: `${w.solved > 0 ? Math.min(w.solved * 25, 100) : 0}%` }}
                    />
                    {w.solved > 0 && (
                      <span className="absolute inset-x-0 bottom-2 text-center text-xs font-bold text-zinc-950">
                        {w.solved}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-zinc-500">{w.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Topics Distribution */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Tag className="h-5 w-5 text-emerald-400" />
              Topic Distribution
            </h3>
            {data.topicDistribution.length === 0 ? (
              <p className="text-zinc-500 text-sm">No topics mastered yet. Add questions to populate metrics.</p>
            ) : (
              <div className="flex flex-wrap gap-2 pt-2">
                {data.topicDistribution.map((t, idx) => (
                  <span 
                    key={idx}
                    className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 border border-white/5 px-3 py-1.5 text-xs text-zinc-300 font-medium hover:border-emerald-500/20 transition-all"
                  >
                    <Code2 className="h-3.5 w-3.5 text-emerald-400" />
                    {t.topic}
                    <span className="ml-1.5 rounded-full bg-zinc-800 px-1.5 py-0.5 text-2xs text-zinc-500 font-semibold">
                      {t.count}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side (Difficulty and Recent History) */}
        <div className="lg:col-span-4 space-y-8">
          {/* Difficulty Distribution */}
          <div className="glass-card rounded-xl p-6 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              Difficulty Levels
            </h3>
            
            <div className="space-y-4">
              {/* Easy progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-emerald-400">Easy</span>
                  <span className="text-zinc-400">{data.difficultyDistribution.EASY} solved ({percentEasy}%)</span>
                </div>
                <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${percentEasy}%` }} />
                </div>
              </div>

              {/* Medium progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-amber-400">Medium</span>
                  <span className="text-zinc-400">{data.difficultyDistribution.MEDIUM} solved ({percentMedium}%)</span>
                </div>
                <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${percentMedium}%` }} />
                </div>
              </div>

              {/* Hard progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-rose-400">Hard</span>
                  <span className="text-zinc-400">{data.difficultyDistribution.HARD} solved ({percentHard}%)</span>
                </div>
                <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: `${percentHard}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Recently Viewed */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-emerald-400" />
              Recently Viewed
            </h3>

            {data.recentlyViewed.length === 0 ? (
              <p className="text-zinc-500 text-sm">No recently viewed questions.</p>
            ) : (
              <div className="space-y-3">
                {data.recentlyViewed.map((q) => (
                  <Link 
                    key={q.id}
                    href={`/questions/${q.id}`}
                    className="block rounded-lg bg-zinc-950/40 border border-white/5 p-3 hover:border-emerald-500/20 transition-all duration-200 group"
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-semibold text-zinc-300 group-hover:text-emerald-400 text-sm line-clamp-1">
                        {q.title}
                      </span>
                      <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full border shrink-0 ml-2 ${
                        q.difficulty === "EASY" 
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                          : q.difficulty === "MEDIUM" 
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/20" 
                          : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}>
                        {q.difficulty}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-500 mt-1 block font-medium">Topic: {q.topic}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
