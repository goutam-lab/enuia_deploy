"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useOnboarding } from "@/components/context/OnboardingContext";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Loader2, Gamepad2, Play, SkipForward } from "lucide-react";
import Link from "next/link";
import { apiUrl } from "@/lib/config";

function OnboardingGameContent() {
  const { userId, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { updateStatus } = useOnboarding();

  const [assignedGame, setAssignedGame] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAssignedGame = async () => {
      if (!userId) return;
      setIsLoading(true);
      try {
        const response = await fetch(
          apiUrl(`/api/onboarding/status/${userId}`)
        );
        if (response.ok) {
          const data = await response.json();
          if (data.game) {
            setAssignedGame(data.game);
          } else {
            const assignResponse = await fetch(
              apiUrl("/api/onboarding/assign-game"),
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user_id: userId }),
              }
            );
            const assignData = await assignResponse.json();
            setAssignedGame(assignData.game);
          }
        }
      } catch (error) {
        console.error("Failed to fetch assigned game:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (userId) fetchAssignedGame();
  }, [userId]);

  const handleSkip = async () => {
    if (!userId) return;
    setIsLoading(true);
    await updateStatus("game", "completed");
    router.push(`/onboarding/tasks?userId=${userId}`);
  };

  const getGameInfo = (game: string | null) => {
    switch (game) {
      case "ocd_pattern":
        return {
          name: "Visual Calm & Pattern Check",
          description:
            "Observe 5 progressive desk scenes and notice how symmetry and disorder feel.",
        };
      case "memory_game":
        return {
          name: "Memory & Spatial Calm",
          description:
            "A gentle visual focus exercise calibrated to map your attention comfort.",
        };
      case "focus_game":
        return {
          name: "Mindful Focus Exercise",
          description:
            "Stay present through structured visual scenes and rate your calm level.",
        };
      default:
        return {
          name: "Cognitive Calm Check",
          description:
            "A quick interactive activity designed to support self-awareness.",
        };
    }
  };

  if (isLoading || authLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  const gameInfo = getGameInfo(assignedGame);

  return (
    <motion.div
      className="flex flex-col h-full items-center justify-center text-center text-white px-4"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="h-16 w-16 rounded-2xl bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300 mb-5">
        <Gamepad2 size={32} />
      </div>

      <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
        Recommended Activity
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-white mt-2">
        {gameInfo.name}
      </h1>
      <p className="text-slate-300/85 mt-3 max-w-md text-sm sm:text-base leading-relaxed">
        {gameInfo.description}
      </p>

      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        <Link
          href={`/game/play?game=${assignedGame || "ocd_pattern"}&userId=${userId}&onboarding=true`}
        >
          <Button size="lg" className="w-full sm:w-auto">
            <Play size={18} />
            <span>Play Now</span>
          </Button>
        </Link>
        <Button
          size="lg"
          onClick={handleSkip}
          variant="outline"
          className="w-full sm:w-auto"
        >
          <SkipForward size={18} />
          <span>Skip for now</span>
        </Button>
      </div>
    </motion.div>
  );
}

export default function OnboardingGamePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <OnboardingGameContent />
    </Suspense>
  );
}
