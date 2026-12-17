"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { AmbientCanvas } from "@/components/AmbientCanvas";
import { apiUrl } from "@/lib/config";

const OCD_SEVERITY_LEVELS = [
  {
    score: 0,
    label: "None",
    description: "No significant organizational discomfort detected",
    color: "text-emerald-300",
  },
  {
    score: 20,
    label: "Mild",
    description: "Minor preference for visual symmetry and tidiness",
    color: "text-teal-300",
  },
  {
    score: 40,
    label: "Moderate",
    description: "Noticeable sensitivity to disorder and misalignment",
    color: "text-amber-300",
  },
  {
    score: 60,
    label: "Significant",
    description: "Strong urge toward order and arrangement",
    color: "text-orange-300",
  },
  {
    score: 80,
    label: "High",
    description: "Elevated sensitivity to visual disorder",
    color: "text-rose-300",
  },
];

const GAME_LEVELS = [
  {
    id: 1,
    name: "Neat Arrangement",
    description: "A calm, neatly aligned workspace",
    items: [
      { id: "book1", type: "book", width: 80, height: 120, x: 100, y: 110, rotation: 0, color: "#0f766e" },
      { id: "cup1", type: "cup", width: 60, height: 80, x: 250, y: 110, rotation: 0, color: "#38bdf8" },
      { id: "plate1", type: "plate", width: 70, height: 70, x: 400, y: 110, rotation: 0, color: "#fde68a" },
    ],
    triggerQuestion: "How comfortable are you with this arrangement?",
    disorderIntensity: 1,
  },
  {
    id: 2,
    name: "Slightly Off-Axis",
    description: "A few items sit slightly out of alignment",
    items: [
      { id: "book1", type: "book", width: 80, height: 120, x: 120, y: 120, rotation: 15, color: "#0f766e" },
      { id: "cup1", type: "cup", width: 60, height: 80, x: 270, y: 110, rotation: -10, color: "#38bdf8" },
      { id: "plate1", type: "plate", width: 70, height: 70, x: 390, y: 90, rotation: 5, color: "#fde68a" },
      { id: "pen1", type: "pen", width: 34, height: 115, x: 210, y: 245, rotation: 45, color: "#64748b" },
    ],
    triggerQuestion: "Does this slight disorder bother you?",
    disorderIntensity: 2,
  },
  {
    id: 3,
    name: "Moderately Scattered",
    description: "Objects are noticeably angled and uneven",
    items: [
      { id: "book1", type: "book", width: 80, height: 120, x: 140, y: 140, rotation: 25, color: "#0f766e" },
      { id: "cup1", type: "cup", width: 60, height: 80, x: 290, y: 120, rotation: -20, color: "#38bdf8" },
      { id: "plate1", type: "plate", width: 70, height: 70, x: 380, y: 80, rotation: 15, color: "#fde68a" },
      { id: "pen1", type: "pen", width: 34, height: 115, x: 220, y: 255, rotation: 65, color: "#64748b" },
      { id: "book2", type: "book", width: 70, height: 100, x: 170, y: 275, rotation: -15, color: "#f97316" },
    ],
    triggerQuestion: "Is this level of disorder uncomfortable for you?",
    disorderIntensity: 3,
  },
  {
    id: 4,
    name: "Unstructured Desk",
    description: "Multiple overlapping angles and asymmetry",
    items: [
      { id: "book1", type: "book", width: 80, height: 120, x: 160, y: 155, rotation: 35, color: "#0f766e" },
      { id: "cup1", type: "cup", width: 60, height: 80, x: 310, y: 130, rotation: -30, color: "#38bdf8" },
      { id: "plate1", type: "plate", width: 70, height: 70, x: 370, y: 70, rotation: 25, color: "#fde68a" },
      { id: "pen1", type: "pen", width: 34, height: 115, x: 240, y: 265, rotation: 85, color: "#64748b" },
      { id: "book2", type: "book", width: 70, height: 100, x: 190, y: 280, rotation: -25, color: "#f97316" },
      { id: "note1", type: "note", width: 90, height: 105, x: 335, y: 200, rotation: 15, color: "#a78bfa" },
    ],
    triggerQuestion: "How uncomfortable does this arrangement feel?",
    disorderIntensity: 4,
  },
  {
    id: 5,
    name: "High Disorder",
    description: "A densely cluttered and asymmetric surface",
    items: [
      { id: "book1", type: "book", width: 80, height: 120, x: 180, y: 175, rotation: 45, color: "#0f766e" },
      { id: "cup1", type: "cup", width: 60, height: 80, x: 330, y: 140, rotation: -40, color: "#38bdf8" },
      { id: "plate1", type: "plate", width: 70, height: 70, x: 360, y: 65, rotation: 35, color: "#fde68a" },
      { id: "pen1", type: "pen", width: 34, height: 115, x: 260, y: 270, rotation: 105, color: "#64748b" },
      { id: "book2", type: "book", width: 70, height: 100, x: 210, y: 285, rotation: -35, color: "#f97316" },
      { id: "note1", type: "note", width: 90, height: 105, x: 355, y: 215, rotation: 25, color: "#a78bfa" },
      { id: "cup2", type: "cup", width: 50, height: 70, x: 280, y: 150, rotation: -15, color: "#fb7185" },
      { id: "paper1", type: "paper", width: 95, height: 75, x: 405, y: 255, rotation: 10, color: "#e2e8f0" },
    ],
    triggerQuestion: "How strongly does this clutter affect your calm?",
    disorderIntensity: 5,
  },
];

interface UserResponse {
  level: number;
  intensity: number;
  response: number;
}

const RESPONSE_OPTIONS = [
  { value: 1, label: "At ease" },
  { value: 2, label: "Slight" },
  { value: 3, label: "Moderate" },
  { value: 4, label: "Unsettled" },
  { value: 5, label: "Strong urge" },
];

function GamePlayContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isOnboarding = searchParams.get("onboarding") === "true";
  const userId =
    searchParams.get("userId") ||
    (typeof window !== "undefined" ? sessionStorage.getItem("userId") : null);

  const [currentLevel, setCurrentLevel] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [ocdScore, setOcdScore] = useState(0);
  const [severityLevel, setSeverityLevel] = useState(OCD_SEVERITY_LEVELS[0]);
  const [userResponses, setUserResponses] = useState<UserResponse[]>([]);
  const [showTriggerQuestion, setShowTriggerQuestion] = useState(false);
  const [viewTime, setViewTime] = useState(0);
  const [hasSeenTable, setHasSeenTable] = useState(false);
  const viewTimerRef = useRef<NodeJS.Timeout | null>(null);

  const currentLevelData = GAME_LEVELS[currentLevel];

  useEffect(() => {
    setViewTime(0);
    setShowTriggerQuestion(false);
    setHasSeenTable(false);

    if (viewTimerRef.current) clearInterval(viewTimerRef.current);
    viewTimerRef.current = setInterval(
      () => setViewTime((prev) => prev + 1),
      1000
    );

    return () => {
      if (viewTimerRef.current) clearInterval(viewTimerRef.current);
    };
  }, [currentLevel]);

  const getSeverityLevel = (score: number) => {
    for (let i = OCD_SEVERITY_LEVELS.length - 1; i >= 0; i--) {
      if (score >= OCD_SEVERITY_LEVELS[i].score) return OCD_SEVERITY_LEVELS[i];
    }
    return OCD_SEVERITY_LEVELS[0];
  };

  const calculateFinalOCDScore = (responses: UserResponse[]) => {
    const responseScore = responses.reduce(
      (sum, item) => sum + item.response * item.intensity * 3,
      0
    );
    const avgResponseScore = Math.min(
      100,
      responseScore / Math.max(1, responses.length)
    );
    const totalViewTime = responses.reduce(
      (sum, _, index) => sum + (5 + index * 2),
      0
    );
    const timeScore = Math.min(100, totalViewTime * 1.5);
    const finalScore = Math.min(
      100,
      Math.round(avgResponseScore * 0.8 + timeScore * 0.2)
    );
    setOcdScore(finalScore);
    setSeverityLevel(getSeverityLevel(finalScore));
  };

  const handleReadyToAnswer = () => {
    setHasSeenTable(true);
    setShowTriggerQuestion(true);
    if (viewTimerRef.current) clearInterval(viewTimerRef.current);
  };

  const handleUserResponse = (response: number) => {
    const nextResponses: UserResponse[] = [
      ...userResponses,
      {
        level: currentLevel + 1,
        intensity: currentLevelData.disorderIntensity,
        response,
      },
    ];
    setUserResponses(nextResponses);
    setShowTriggerQuestion(false);

    if (currentLevel + 1 < GAME_LEVELS.length) {
      setTimeout(() => setCurrentLevel((prev) => prev + 1), 350);
    } else {
      calculateFinalOCDScore(nextResponses);
      setIsCompleted(true);
    }
  };

  const handleOnboardingComplete = async () => {
    if (!userId) return;
    try {
      await fetch(apiUrl("/api/onboarding/update"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          step: "game",
          status: "completed",
        }),
      });
    } catch (error) {
      console.error("Failed to update onboarding status:", error);
    }
    router.push(`/onboarding/tasks?userId=${userId}`);
  };

  if (isCompleted) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4 text-slate-100">
        <AmbientCanvas />
        <div className="relative z-10 sanctuary-card p-7 sm:p-10 max-w-2xl w-full space-y-6">
          <div className="text-center space-y-3">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300">
              <ShieldCheck size={28} />
            </div>
            <h2 className="font-serif text-4xl text-white">
              Assessment Complete
            </h2>
            <p className="text-xs text-slate-400">
              Summary across {GAME_LEVELS.length} spatial disorder levels
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-6 text-center space-y-3">
            <div className="font-mono text-5xl font-bold text-white">
              {ocdScore}
              <span className="text-lg text-slate-400">/100</span>
            </div>
            <div className={`text-lg font-semibold ${severityLevel.color}`}>
              {severityLevel.label} Sensitivity
            </div>
            <p className="text-xs text-slate-400">
              {severityLevel.description}
            </p>
            <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden mt-3">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-400 transition-all duration-700"
                style={{ width: `${ocdScore}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-5 space-y-2">
            {userResponses.map((r) => (
              <div
                key={r.level}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-slate-400">
                  Level {r.level} (Intensity {r.intensity}/5)
                </span>
                <span className="font-medium text-slate-200">
                  {RESPONSE_OPTIONS.find((o) => o.value === r.response)?.label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {isOnboarding ? (
              <button
                onClick={handleOnboardingComplete}
                className="flex-1 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#051014] font-semibold py-3 text-sm transition-colors"
              >
                Continue Onboarding
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    setCurrentLevel(0);
                    setUserResponses([]);
                    setIsCompleted(false);
                  }}
                  className="flex-1 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#051014] font-semibold py-3 text-sm transition-colors"
                >
                  Retake Assessment
                </button>
                <button
                  onClick={() =>
                    router.push(`/home${userId ? `?userId=${userId}` : ""}`)
                  }
                  className="flex-1 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-white font-semibold py-3 text-sm transition-colors"
                >
                  Return to Sanctuary
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative p-4 sm:p-8 text-slate-100">
      <AmbientCanvas />

      <div className="relative z-10 mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
              Level {currentLevel + 1} of {GAME_LEVELS.length}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-white">
              {currentLevelData.name}
            </h1>
            <p className="text-xs text-slate-400">
              {currentLevelData.description}
            </p>
          </div>
          <div className="rounded-full bg-white/[0.06] border border-white/15 px-4 py-2 font-mono text-sm">
            {viewTime}s
          </div>
        </div>

        <div className="sanctuary-card p-6 sm:p-8 space-y-6">
          <div className="relative mx-auto w-full max-w-[560px] h-[340px] rounded-2xl bg-[#070b11] border border-white/[0.1] overflow-hidden shadow-inner">
            {currentLevelData.items.map((item) => (
              <div
                key={item.id}
                className="absolute transition-all duration-500 flex items-center justify-center text-[11px] font-mono font-bold text-[#070b11]"
                style={{
                  left: item.x - item.width / 2,
                  top: item.y - item.height / 2,
                  width: item.width,
                  height: item.height,
                  transform: `rotate(${item.rotation}deg)`,
                  backgroundColor: item.color,
                  borderRadius:
                    item.type === "plate"
                      ? "50%"
                      : item.type === "cup"
                      ? "50% 50% 60% 60%"
                      : "6px",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.45)",
                }}
              >
                {item.type}
              </div>
            ))}
          </div>

          {!hasSeenTable ? (
            <div className="text-center">
              <button
                onClick={handleReadyToAnswer}
                className="rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#051014] font-semibold px-7 py-3 text-sm transition-colors"
              >
                I&rsquo;ve Observed the Desk
              </button>
            </div>
          ) : (
            showTriggerQuestion && (
              <div className="space-y-4 text-center">
                <p className="font-serif text-2xl text-white">
                  {currentLevelData.triggerQuestion}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {RESPONSE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleUserResponse(opt.value)}
                      className="rounded-2xl border border-white/10 bg-white/[0.04] hover:bg-emerald-400/15 hover:border-emerald-400/45 py-3 px-2 transition-all"
                    >
                      <span className="block font-mono text-base font-bold text-white">
                        {opt.value}
                      </span>
                      <span className="block text-[11px] text-slate-400 mt-0.5">
                        {opt.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default function GamePlayPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#070b11]">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <GamePlayContent />
    </Suspense>
  );
}
