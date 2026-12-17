"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, ShieldCheck, BarChart3, Play, Loader2 } from "lucide-react";
import { AmbientCanvas } from "@/components/AmbientCanvas";
import { LoggedInNavbar } from "@/components/LoggedInNavbar";

const GAME_TIPS = [
  "Observe each desk arrangement carefully before rating.",
  "Rate how uncomfortable each arrangement makes you feel.",
  "There are no right or wrong answers—trust your first instinct.",
  "The assessment moves gently through 5 levels of increasing disorder.",
];

function GameIntroContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");
  const [isLoading, setIsLoading] = useState(false);
  const [currentTip, setCurrentTip] = useState(0);

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % GAME_TIPS.length);
    }, 4500);
    return () => clearInterval(tipInterval);
  }, []);

  const startGame = () => {
    setIsLoading(true);
    const query = userId ? `?userId=${userId}` : "";
    router.push(`/game/play${query}`);
  };

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden text-slate-100">
      <AmbientCanvas />
      <LoggedInNavbar />

      <main className="relative z-10 mx-auto max-w-5xl px-4 pt-24 pb-16 space-y-10">
        <motion.header
          className="text-center space-y-3"
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
            Cognitive Assessment
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl text-white">
            Visual Calm &amp; Order Check
          </h1>
          <p className="text-slate-300/85 max-w-xl mx-auto text-sm sm:text-base">
            Explore 5 progressive spatial scenes to observe how symmetry,
            clutter, and visual structure shape your comfort.
          </p>
        </motion.header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <div className="md:col-span-7 sanctuary-card p-7 flex flex-col justify-between space-y-6">
            <div>
              <h2 className="font-serif text-3xl text-white">How It Works</h2>
              <div className="mt-5 space-y-4">
                {[
                  {
                    icon: Eye,
                    title: "Observe the Table",
                    desc: "Take a few seconds to view each spatial arrangement.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Rate Comfort Honestly",
                    desc: "Use a 1–5 scale from completely at ease to overwhelmed.",
                  },
                  {
                    icon: BarChart3,
                    title: "Receive Insights",
                    desc: "See your sensitivity score and per-level breakdown.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3.5">
                      <div className="h-10 w-10 rounded-xl bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                        <Icon size={18} />
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-950/40 border border-emerald-400/20 p-4 text-xs text-slate-300">
              <span className="font-semibold text-emerald-300">Note:</span> This
              tool supports self-awareness and is not a clinical diagnosis.
            </div>
          </div>

          <div className="md:col-span-5 sanctuary-card p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="font-mono text-xs uppercase tracking-widest text-teal-300">
                Scene Preview
              </p>
              <div className="rounded-2xl bg-[#070b11] border border-white/[0.08] h-44 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="w-20 h-12 rounded-lg bg-amber-700/70 border border-amber-400/30 mb-3" />
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-full bg-teal-400/70 rotate-12" />
                  <div className="w-11 h-7 rounded bg-emerald-400/70 -rotate-6" />
                  <div className="w-7 h-10 rounded bg-amber-300/70 rotate-45" />
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300 mb-1">
                  Mindful Tip
                </p>
                <p className="text-xs text-slate-300">{GAME_TIPS[currentTip]}</p>
              </div>
            </div>

            <button
              onClick={startGame}
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#051014] font-semibold py-3.5 text-sm transition-all shadow-[0_10px_30px_-8px_rgba(52,211,153,0.55)]"
            >
              {isLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Play size={18} />
              )}
              <span>{isLoading ? "Preparing..." : "Start 5-Level Check"}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function GameIntroPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#070b11]">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <GameIntroContent />
    </Suspense>
  );
}
