"use client";

import React, { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { User, Mail, Calendar, BookOpen, LogOut, Loader2, Star, Flame } from "lucide-react";

interface ProfileStats {
  solvedCount: number;
  favCount: number;
  streak: number;
  favoriteTopics: string[];
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    } else if (status === "authenticated") {
      // Pull stats from dashboard API to populate profile metrics
      fetch("/api/dashboard")
        .then((res) => res.json())
        .then((data) => {
          setStats({
            solvedCount: data.totalQuestions,
            favCount: data.totalFavorites,
            streak: data.currentStreak,
            favoriteTopics: data.topicDistribution.slice(0, 3).map((t: any) => t.topic),
          });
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 w-full flex-1 flex flex-col justify-center">
      <div className="glass-card rounded-xl border border-white/10 overflow-hidden shadow-2xl relative">
        {/* Profile background banner */}
        <div className="h-32 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 border-b border-white/5" />
        
        <div className="px-6 pb-6 relative">
          {/* Avatar and name header */}
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-10 mb-6">
            {session?.user?.image ? (
              <img
                src={session.user.image}
                alt={session.user.name || "User"}
                className="h-20 w-20 rounded-full border-4 border-zinc-950 object-cover bg-zinc-900"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-zinc-950 bg-emerald-500 text-background font-extrabold text-2xl shadow-lg">
                {session?.user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-extrabold text-white">{session?.user?.name || "Learner"}</h2>
              <span className="text-zinc-400 text-sm flex items-center gap-1.5 justify-center sm:justify-start">
                <Mail className="h-4 w-4 text-zinc-500" />
                {session?.user?.email}
              </span>
            </div>
          </div>

          {/* Account Details & Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-white/5 pt-6">
            {/* Stats list */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">DSA Stats Overview</h3>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-zinc-950/50 rounded-lg p-3 border border-white/5 text-center">
                  <span className="block text-zinc-500 text-2xs uppercase font-bold">Solved</span>
                  <span className="text-white font-extrabold text-lg mt-1 block">{stats?.solvedCount || 0}</span>
                </div>
                <div className="bg-zinc-950/50 rounded-lg p-3 border border-white/5 text-center">
                  <span className="block text-zinc-500 text-2xs uppercase font-bold">Favorites</span>
                  <span className="text-rose-400 font-extrabold text-lg mt-1 block">{stats?.favCount || 0}</span>
                </div>
                <div className="bg-zinc-950/50 rounded-lg p-3 border border-white/5 text-center">
                  <span className="block text-zinc-500 text-2xs uppercase font-bold">Streak</span>
                  <span className="text-amber-400 font-extrabold text-lg mt-1 block">{stats?.streak || 0}d</span>
                </div>
              </div>

              {stats && stats.favoriteTopics.length > 0 && (
                <div className="pt-2">
                  <span className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Favorite Topics</span>
                  <div className="flex flex-wrap gap-1.5">
                    {stats.favoriteTopics.map((topic, i) => (
                      <span key={i} className="rounded bg-zinc-900 border border-white/5 px-2.5 py-1 text-xs text-zinc-300 font-semibold">{topic}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Account configuration info */}
            <div className="space-y-4 md:border-l md:border-white/5 md:pl-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Account Settings</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-zinc-500">Integration</span>
                  <span className="text-zinc-300 font-semibold">Active Session</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-zinc-500">Security</span>
                  <span className="text-emerald-400 font-semibold">SSL Secured</span>
                </div>
              </div>

              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/20 py-2.5 text-sm font-bold text-rose-400 hover:bg-rose-500/20 transition-all mt-4"
              >
                <LogOut className="h-4.5 w-4.5" />
                Sign Out from Device
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
