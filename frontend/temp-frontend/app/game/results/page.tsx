"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { Loader2, AlertTriangle } from "lucide-react";
import { AmbientCanvas } from "@/components/AmbientCanvas";

interface GameScores {
  attention: number;
  anxiety: number;
  perseverance: number;
  overall: number;
}

function GameResultsContent() {
  const searchParams = useSearchParams();
  const [scores, setScores] = useState<GameScores | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const scoresJson = searchParams.get("scores");
    if (scoresJson) {
      try {
        setScores(JSON.parse(scoresJson));
      } catch (error) {
        console.error("Error parsing scores:", error);
      }
    }
    setIsLoading(false);
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070b11]">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!scores) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4 text-slate-100">
        <AmbientCanvas />
        <div className="relative z-10 sanctuary-card p-8 max-w-md w-full text-center space-y-4">
          <AlertTriangle className="mx-auto text-amber-300" size={32} />
          <h1 className="font-serif text-3xl text-white">
            Results Not Available
          </h1>
          <p className="text-sm text-slate-400">
            Play the assessment to generate your attention &amp; calm summary.
          </p>
          <Link
            href="/game/intro"
            className="inline-block rounded-full bg-emerald-400 text-[#051014] px-6 py-2.5 text-sm font-semibold"
          >
            Open Game
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 text-slate-100">
      <AmbientCanvas />
      <div className="relative z-10 sanctuary-card p-8 max-w-md w-full space-y-6">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
            Performance Summary
          </p>
          <h1 className="font-serif text-4xl text-white mt-1">Game Results</h1>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Attention", value: scores.attention },
            { label: "Calmness", value: 1 - scores.anxiety },
            { label: "Perseverance", value: scores.perseverance },
            { label: "Overall", value: scores.overall },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-4 text-center"
            >
              <div className="font-mono text-2xl font-bold text-emerald-300">
                {(metric.value * 100).toFixed(0)}%
              </div>
              <div className="text-xs text-slate-400 mt-1">{metric.label}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5">
          <Link
            href="/game/intro"
            className="rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#051014] text-center py-3 text-sm font-semibold"
          >
            Play Again
          </Link>
          <Link
            href="/home"
            className="rounded-full border border-white/15 bg-white/[0.05] text-white text-center py-3 text-sm font-semibold"
          >
            Return to Sanctuary
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function GameResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#070b11]">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <GameResultsContent />
    </Suspense>
  );
}
