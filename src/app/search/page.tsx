"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search as SearchIcon, Heart, Filter, Code2, Loader2, ArrowRight } from "lucide-react";

interface QuestionItem {
  id: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  category: string;
  topic: string;
  pattern: string;
  isFavorite: boolean;
  createdAt: string;
}

export default function SearchPage() {
  const { status } = useSession();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  const fetchQuestions = () => {
    setLoading(true);
    let url = `/api/questions?search=${encodeURIComponent(search)}`;
    if (difficulty) {
      url += `&difficulty=${difficulty}`;
    }

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setQuestions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchQuestions();
    }
  }, [status, difficulty]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchQuestions();
  };

  const toggleFavorite = async (questionId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId }),
      });
      if (res.ok) {
        setQuestions((prev) =>
          prev.map((q) =>
            q.id === questionId ? { ...q, isFavorite: !q.isFavorite } : q
          )
        );
      }
    } catch (err) {
      console.error(err);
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 w-full flex-1">
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-extrabold text-white">Search Library</h1>
        <p className="text-zinc-400 mt-1">Explore your collection of saved algorithmic problems.</p>
      </div>

      {/* Filter Row */}
      <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
            <SearchIcon className="h-4.5 w-4.5" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, topic, or keyword..."
            className="block w-full rounded-lg border border-white/10 bg-zinc-950/50 py-2.5 pl-10 pr-3 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
          />
        </div>

        <div className="flex gap-4">
          <div className="relative">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="appearance-none block rounded-lg border border-white/10 bg-zinc-950/50 py-2.5 pl-4 pr-10 text-sm text-zinc-300 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            >
              <option value="">All Difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-zinc-500">
              <Filter className="h-4 w-4" />
            </span>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-background hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/10"
          >
            Search
          </button>
        </div>
      </form>

      {/* Results grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      ) : questions.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-white/10 rounded-xl space-y-3">
          <p className="text-zinc-500">No matching questions found in your library.</p>
          <Link 
            href="/questions/new" 
            className="inline-flex items-center gap-1.5 text-emerald-400 hover:underline text-sm font-semibold"
          >
            Import a new question now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {questions.map((q) => (
            <Link
              key={q.id}
              href={`/questions/${q.id}`}
              className="glass-card rounded-xl p-5 border border-white/5 hover:border-emerald-500/20 hover:scale-[1.01] transition-all duration-200 flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full border ${
                    q.difficulty === "EASY"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : q.difficulty === "MEDIUM"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                  }`}>
                    {q.difficulty}
                  </span>
                  
                  <button
                    onClick={(e) => toggleFavorite(q.id, e)}
                    className="text-zinc-500 hover:text-rose-400 transition-all p-1"
                  >
                    <Heart className={`h-4.5 w-4.5 ${q.isFavorite ? "fill-rose-500 text-rose-500" : ""}`} />
                  </button>
                </div>

                <div>
                  <h3 className="font-bold text-white group-hover:text-emerald-400 text-base line-clamp-1 transition-all">
                    {q.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-zinc-500">
                    <span className="font-semibold">{q.category}</span>
                    <span>•</span>
                    <span className="font-medium">{q.topic}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-white/5 pt-3 flex justify-between items-center text-zinc-500 text-2xs font-semibold">
                <div className="flex items-center gap-1">
                  <Code2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Pattern: {q.pattern}</span>
                </div>
                <span>{new Date(q.createdAt).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
