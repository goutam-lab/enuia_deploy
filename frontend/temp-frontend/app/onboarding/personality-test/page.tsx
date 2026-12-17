"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useOnboarding } from "@/components/context/OnboardingContext";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import { apiUrl } from "@/lib/config";

interface Question {
  id: number;
  text: string;
  dimension: string[];
}

interface Answer {
  questionId: number;
  value: number;
}

const SCALE_LABELS = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" },
];

function PersonalityTestContent() {
  const { userId, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { updateStatus } = useOnboarding();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!userId) return;
      setIsLoading(true);
      try {
        const response = await fetch(apiUrl("/api/personality/questions"));
        if (response.ok) {
          const data = await response.json();
          setQuestions(
            data.questions.map(
              (q: { id: number; question: string; dimension: string[] }) => ({
                id: q.id,
                text: q.question,
                dimension: q.dimension,
              })
            )
          );
        }
      } catch (error) {
        console.error("Failed to fetch questions:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuestions();
  }, [userId]);

  const handleAnswer = async (value: number) => {
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ || isSubmitting) return;

    const newAnswers = [
      ...answers.filter((a) => a.questionId !== currentQ.id),
      { questionId: currentQ.id, value },
    ];
    setAnswers(newAnswers);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) =>
        Math.min(questions.length - 1, prev + 1)
      );
    } else {
      setIsSubmitting(true);
      try {
        await fetch(apiUrl("/api/personality/submit"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, answers: newAnswers }),
        });
        await updateStatus("personality_test", "completed");
        router.push(`/onboarding/chatbot?userId=${userId}`);
      } catch (error) {
        console.error("Failed to submit personality test:", error);
        setIsSubmitting(false);
      }
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progress =
    questions.length > 0
      ? (Math.min(currentQuestionIndex + 1, questions.length) /
          questions.length) *
        100
      : 0;

  if (authLoading || (isLoading && questions.length === 0) || isSubmitting) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-slate-300">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
        <p className="text-sm">
          {isSubmitting
            ? "Calibrating your personality profile..."
            : "Loading questions..."}
        </p>
      </div>
    );
  }

  return (
    <div className="h-full w-full text-white flex flex-col items-center justify-center px-2">
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span className="font-mono text-emerald-300">
            PERSONALITY CALIBRATION
          </span>
          <span className="font-mono">
            {currentQuestionIndex + 1} / {questions.length}
          </span>
        </div>

        <div className="w-full bg-white/10 rounded-full h-1.5 mb-8 overflow-hidden">
          <motion.div
            className="bg-gradient-to-r from-emerald-400 to-teal-300 h-1.5 rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>

        <AnimatePresence mode="wait">
          {currentQuestion && (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.28 }}
              className="space-y-8"
            >
              <h2 className="font-serif text-3xl sm:text-4xl text-white leading-snug min-h-[96px]">
                {currentQuestion.text}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                {SCALE_LABELS.map((item) => (
                  <button
                    key={item.value}
                    onClick={() => handleAnswer(item.value)}
                    disabled={isSubmitting}
                    className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-slate-200 hover:bg-emerald-400/15 hover:border-emerald-400/45 transition-all disabled:opacity-50"
                  >
                    <span className="font-mono text-lg font-bold">
                      {item.value}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-1 text-center leading-tight">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>

              {currentQuestionIndex > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))
                  }
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  <ArrowLeft size={14} />
                  <span>Previous question</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function PersonalityTestPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <PersonalityTestContent />
    </Suspense>
  );
}
