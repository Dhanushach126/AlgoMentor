import React from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center min-h-[70vh] relative">
      {/* Background blur decorative element */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-72 w-72 rounded-full bg-emerald-500/5 blur-3xl" />
      
      <div className="max-w-md space-y-6 glass-card p-8 rounded-xl border border-white/10 flex flex-col items-center">
        <div className="h-16 h-16 w-16 w-16 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center animate-bounce">
          <AlertCircle className="h-8 w-8" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">404 - Logic Error</h2>
          <p className="text-zinc-400 text-sm leading-relaxed">
            The path pointer you requested has traversed out of bounds or doesn't exist.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-background hover:bg-emerald-400 hover:scale-105 active:scale-95 transition-all duration-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
