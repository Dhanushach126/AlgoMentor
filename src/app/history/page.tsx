"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Clock, Code2, Loader2, ArrowRight, BookOpen } from "lucide-react";

interface HistoryItem {
  id: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  category: string;
  topic: string;
  viewedAt: string;
}

export default function HistoryPage() {
  const { status } = useSession();
  const router = useRouter();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/history")
        .then((res) => res.json())
        .then((data) => {
          setHistory(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [status]);

  if (status === "loading" || loading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[70vh]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 w-full flex-1">
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <Clock className="h-8 w-8 text-emerald-400" />
          Study Logs & History
        </h1>
        <p className="text-zinc-400 mt-1">Review the list of coding challenges you analyzed recently.</p>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-white/10 rounded-xl space-y-3">
          <p className="text-zinc-500">No recently viewed questions found.</p>
          <Link 
            href="/questions/new" 
            className="inline-flex items-center gap-1.5 text-emerald-400 hover:underline text-sm font-semibold"
          >
            Import a new question now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="relative border-l border-white/10 pl-6 ml-3 space-y-8">
          {history.map((h, index) => (
            <div key={index} className="relative">
              {/* Timeline marker */}
              <span className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-background border border-emerald-500 text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>

              <div className="glass-card rounded-xl p-5 border border-white/5 hover:border-emerald-500/20 transition-all duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Link 
                        href={`/questions/${h.id}`}
                        className="text-base font-bold text-white hover:text-emerald-400 transition-all line-clamp-1"
                      >
                        {h.title}
                      </Link>
                      <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                        h.difficulty === "EASY"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : h.difficulty === "MEDIUM"
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}>
                        {h.difficulty}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <span className="font-semibold">{h.category}</span>
                      <span>•</span>
                      <span className="font-medium">Topic: {h.topic}</span>
                    </div>
                  </div>

                  <div className="text-zinc-500 text-xs sm:text-right font-medium">
                    <span className="block">Reviewed on:</span>
                    <span>{new Date(h.viewedAt).toLocaleDateString()} at {new Date(h.viewedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
