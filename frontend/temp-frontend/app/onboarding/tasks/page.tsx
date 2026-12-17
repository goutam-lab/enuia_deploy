"use client";

import { useState, FormEvent, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useOnboarding } from "@/components/context/OnboardingContext";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, ArrowRight } from "lucide-react";
import { apiUrl } from "@/lib/config";

function OnboardingTaskContent() {
  const { userId, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { updateStatus } = useOnboarding();

  const [taskTitle, setTaskTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !userId) return;

    setIsSubmitting(true);
    try {
      await fetch(apiUrl("/api/tasks"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: taskTitle,
          user_id: userId,
          category: "GENERAL",
        }),
      });
      await updateStatus("task_creation", "completed");
      router.push(`/onboarding/community?userId=${userId}`);
    } catch (error) {
      console.error("Failed to create task:", error);
      setIsSubmitting(false);
    }
  };

  const handleSkip = async () => {
    if (!userId) return;
    setIsSubmitting(true);
    await updateStatus("task_creation", "completed");
    router.push(`/onboarding/community?userId=${userId}`);
  };

  if (authLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-full items-center justify-center text-center text-white px-4"
    >
      <div className="h-16 w-16 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-300 mb-5">
        <Sparkles size={32} />
      </div>

      <h1 className="font-serif text-4xl text-white">
        Set your first micro-goal
      </h1>
      <p className="text-slate-300/85 mt-2 max-w-md text-sm sm:text-base">
        What is one small, kind thing you can do for your mind today?
      </p>

      <form onSubmit={handleSubmit} className="mt-7 w-full max-w-md space-y-3">
        <input
          type="text"
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
          placeholder="e.g., Take a 10-minute screen-free walk"
          className="sanctuary-input text-center"
        />
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || !taskTitle.trim()}
          className="w-full"
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <>
              <span>Create Goal &amp; Continue</span>
              <ArrowRight size={16} />
            </>
          )}
        </Button>
      </form>

      <Button
        onClick={handleSkip}
        disabled={isSubmitting}
        variant="ghost"
        className="mt-4 text-slate-400"
      >
        Skip for now
      </Button>
    </motion.div>
  );
}

export default function OnboardingTaskPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <OnboardingTaskContent />
    </Suspense>
  );
}
