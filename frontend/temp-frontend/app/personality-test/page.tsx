"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { AmbientCanvas } from "@/components/AmbientCanvas";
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

export default function PersonalityTestPage() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultType, setResultType] = useState<string | null>(null);
  const [savedToAccount, setSavedToAccount] = useState(false);

  const loadQuestions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetch(apiUrl("/api/personality/questions"));
      if (!response.ok) {
        throw new Error(`Failed to fetch questions (${response.status})`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.questions)) {
        setQuestions(
          data.questions.map(
            (q: { id: number; question: string; dimension: string[] }) => ({
              id: q.id,
              text: q.question,
              dimension: q.dimension,
            })
          )
        );
      } else {
        throw new Error(data.error || "Invalid response from server");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load questions"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const computeLocalType = (finalAnswers: Answer[]) => {
    const scores: Record<string, number> = {
      I: 0,
      E: 0,
      N: 0,
      S: 0,
      T: 0,
      F: 0,
      J: 0,
      P: 0,
    };

    for (const ans of finalAnswers) {
      const q = questions.find((item) => item.id === ans.questionId);
      if (!q || q.dimension.length !== 2) continue;
      const [dim1, dim2] = q.dimension;
      if (ans.value <= 2) {
        scores[dim1] += 3 - ans.value;
      } else if (ans.value >= 4) {
        scores[dim2] += ans.value - 3;
      }
    }

    return (
      (scores.I >= scores.E ? "I" : "E") +
      (scores.N >= scores.S ? "N" : "S") +
      (scores.T >= scores.F ? "T" : "F") +
      (scores.J >= scores.P ? "J" : "P")
    );
  };

  const handleSubmit = async (finalAnswers: Answer[]) => {
    setIsSubmitting(true);
    setError(null);
    const localType = computeLocalType(finalAnswers);

    try {
      const storedUserId =
        typeof window !== "undefined" ? sessionStorage.getItem("userId") : null;

      if (storedUserId) {
        const res = await fetch(apiUrl("/api/personality/submit"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: storedUserId, answers: finalAnswers }),
        });
        if (res.ok) {
          const result = await res.json();
          setResultType(result.personalityType || localType);
          setSavedToAccount(true);
          return;
        }
      }

      setResultType(localType);
      setSavedToAccount(false);
    } catch {
      setResultType(localType);
      setSavedToAccount(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAnswer = (value: number) => {
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ || isSubmitting) return;
    const updated = [
      ...answers.filter((a) => a.questionId !== currentQ.id),
      { questionId: currentQ.id, value },
    ];
    setAnswers(updated);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) =>
        Math.min(questions.length - 1, prev + 1)
      );
    } else {
      handleSubmit(updated);
    }
  };

  const handleReset = () => {
    setAnswers([]);
    setCurrentQuestionIndex(0);
    setResultType(null);
    setSavedToAccount(false);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progress =
    questions.length > 0
      ? (Math.min(currentQuestionIndex + 1, questions.length) /
          questions.length) *
        100
      : 0;

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      <AmbientCanvas videoSrc="/2882620-hd_1920_1080_30fps.mp4" />

      <div className="relative z-10 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
          <span className="font-serif italic text-2xl text-white">Eunoia</span>
        </div>

        <div className="sanctuary-card p-7 sm:p-10">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-300">
              <Loader2 className="h-9 w-9 animate-spin text-emerald-400" />
              <p className="text-sm">Loading personality prompts...</p>
            </div>
          ) : error ? (
            <div className="py-10 text-center space-y-4">
              <p className="text-red-300 text-sm">{error}</p>
              <button
                onClick={loadQuestions}
                className="rounded-full bg-emerald-400 text-[#051014] px-6 py-2.5 text-sm font-semibold hover:bg-emerald-300 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : resultType ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-4 space-y-6"
            >
              <div className="mx-auto h-16 w-16 rounded-full bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300">
                <CheckCircle2 size={32} />
              </div>

              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
                  Your Archetype
                </p>
                <h1 className="font-serif text-6xl text-white mt-2">
                  {resultType}
                </h1>
                <p className="text-sm text-slate-300 mt-3 max-w-md mx-auto">
                  {savedToAccount
                    ? "Your profile has been saved to your sanctuary so MindfulAI can adapt its tone and reflections to you."
                    : "Create an account or log in to save this calibration and unlock MindfulAI, cognitive games, and habit streaks."}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {savedToAccount ? (
                  <Link
                    href="/home"
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-[#051014] hover:bg-emerald-300 transition-colors"
                  >
                    <span>Open Sanctuary</span>
                    <ArrowRight size={16} />
                  </Link>
                ) : (
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-[#051014] hover:bg-emerald-300 transition-colors"
                  >
                    <span>Save &amp; Create Account</span>
                    <ArrowRight size={16} />
                  </Link>
                )}

                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-sm text-slate-200 hover:bg-white/[0.1] transition-colors"
                >
                  <RotateCcw size={15} />
                  <span>Retake</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                <span className="inline-flex items-center gap-1.5 text-emerald-300 font-mono">
                  <Brain size={14} /> PERSONALITY CALIBRATION
                </span>
                <span className="font-mono">
                  {currentQuestionIndex + 1} / {questions.length}
                </span>
              </div>

              <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden mb-8">
                <motion.div
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full"
                  initial={{ width: 0 }}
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
                    transition={{ duration: 0.25 }}
                    className="space-y-8"
                  >
                    <h2 className="font-serif text-3xl sm:text-4xl text-white leading-snug min-h-[96px]">
                      {currentQuestion.text}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                      {SCALE_LABELS.map((item) => {
                        const isSelected = answers.some(
                          (a) =>
                            a.questionId === currentQuestion.id &&
                            a.value === item.value
                        );
                        return (
                          <button
                            key={item.value}
                            onClick={() => handleAnswer(item.value)}
                            disabled={isSubmitting}
                            className={`flex flex-col items-center justify-center rounded-2xl border p-3.5 transition-all ${
                              isSelected
                                ? "bg-emerald-400/20 border-emerald-400 text-emerald-200"
                                : "bg-white/[0.04] border-white/[0.1] text-slate-200 hover:bg-emerald-400/15 hover:border-emerald-400/40"
                            }`}
                          >
                            <span className="font-mono text-lg font-bold">
                              {item.value}
                            </span>
                            <span className="text-[11px] text-slate-400 mt-1 text-center leading-tight">
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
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
          )}
        </div>
      </div>
    </main>
  );
}
