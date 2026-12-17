"use client";

import React, { useEffect, useCallback, Suspense } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useRouter, usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";
import { OnboardingContext } from "@/components/context/OnboardingContext";
import { AmbientCanvas } from "@/components/AmbientCanvas";
import { apiUrl } from "@/lib/config";

const STEPS = [
  { label: "Personality", path: "/onboarding/personality-test" },
  { label: "MindfulAI", path: "/onboarding/chatbot" },
  { label: "Calm Game", path: "/onboarding/game" },
  { label: "First Goal", path: "/onboarding/tasks" },
  { label: "Community", path: "/onboarding/community" },
];

function OnboardingShell({ children }: { children: React.ReactNode }) {
  const { userId, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !userId) {
      router.push("/login");
    }
  }, [userId, isLoading, router]);

  const updateStatus = useCallback(
    async (step: string, status: string) => {
      if (!userId) return;
      try {
        await fetch(apiUrl("/api/onboarding/update"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: userId, step, status }),
        });
      } catch (error) {
        console.error(`Failed to update onboarding step ${step}:`, error);
      }
    },
    [userId]
  );

  if (isLoading || !userId) {
    return (
      <main className="h-[100dvh] w-full relative flex items-center justify-center">
        <AmbientCanvas videoSrc="/2882620-hd_1920_1080_30fps.mp4" />
        <Loader2 className="relative z-10 h-10 w-10 animate-spin text-emerald-400" />
      </main>
    );
  }

  const activeIdx = Math.max(
    0,
    STEPS.findIndex((s) => pathname.startsWith(s.path))
  );

  return (
    <OnboardingContext.Provider value={{ updateStatus }}>
      <main className="h-[100dvh] w-full overflow-hidden relative flex flex-col items-center justify-center p-4">
        <AmbientCanvas videoSrc="/2882620-hd_1920_1080_30fps.mp4" />

        {/* Step Indicator */}
        <div className="relative z-10 w-full max-w-4xl mb-4 flex items-center justify-between gap-3 px-2">
          <span className="font-serif italic text-2xl text-white">Eunoia</span>
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
            {STEPS.map((step, idx) => {
              const done = idx < activeIdx;
              const current = idx === activeIdx;
              return (
                <div
                  key={step.path}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors whitespace-nowrap ${
                    current
                      ? "bg-emerald-400/20 border-emerald-400/50 text-emerald-200"
                      : done
                      ? "bg-white/[0.06] border-white/15 text-slate-200"
                      : "bg-white/[0.02] border-white/[0.06] text-slate-500"
                  }`}
                >
                  <span className="font-mono text-[10px]">0{idx + 1}</span>
                  <span className="hidden sm:inline">{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 sanctuary-card p-6 sm:p-8 w-full max-w-4xl h-[82vh] flex flex-col overflow-hidden"
        >
          {children}
        </motion.div>
      </main>
    </OnboardingContext.Provider>
  );
}

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main className="h-[100dvh] w-full bg-[#070b11] flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
        </main>
      }
    >
      <OnboardingShell>{children}</OnboardingShell>
    </Suspense>
  );
}
