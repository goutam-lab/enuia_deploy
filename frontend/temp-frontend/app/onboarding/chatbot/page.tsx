"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useOnboarding } from "@/components/context/OnboardingContext";
import ChatArea from "@/components/ChatArea";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight } from "lucide-react";
import { apiUrl } from "@/lib/config";

function OnboardingChatbotContent() {
  const { userId, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { updateStatus } = useOnboarding();

  const [timeLeft, setTimeLeft] = useState(180);
  const [isComplete, setIsComplete] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleCompletion = useCallback(async () => {
    if (isComplete || !userId) return;
    setIsComplete(true);
    if (timerRef.current) clearInterval(timerRef.current);

    await updateStatus("chatbot_interaction", "completed");
    await fetch(apiUrl("/api/onboarding/assign-game"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId }),
    });

    router.push(`/onboarding/game?userId=${userId}`);
  }, [isComplete, userId, updateStatus, router]);

  useEffect(() => {
    if (userId && !isComplete) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleCompletion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [userId, isComplete, handleCompletion]);

  if (authLoading || !userId) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-white/[0.08]">
        <div>
          <h1 className="font-serif text-3xl text-white">
            Say hello to MindfulAI
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Share what&rsquo;s on your mind for a moment, or continue when ready.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="font-mono text-sm bg-emerald-400/15 border border-emerald-400/30 text-emerald-200 rounded-full px-3.5 py-1">
            {Math.floor(timeLeft / 60)}:
            {(timeLeft % 60).toString().padStart(2, "0")}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCompletion}
            className="gap-1.5"
          >
            <span>Continue</span>
            <ArrowRight size={14} />
          </Button>
        </div>
      </div>

      <div className="flex-grow min-h-0">
        <ChatArea
          userId={userId}
          conversationId={conversationId}
          onConversationStarted={setConversationId}
        />
      </div>
    </div>
  );
}

export default function OnboardingChatbotPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <OnboardingChatbotContent />
    </Suspense>
  );
}
