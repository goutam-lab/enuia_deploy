"use client";

import React, { useState, useEffect, Suspense, FormEvent, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { LoggedInNavbar } from "@/components/LoggedInNavbar";
import ProfileTaskPanel from "@/components/ProfileTaskPanel";
import { AmbientCanvas } from "@/components/AmbientCanvas";
import { CelebrationBurst } from "@/components/CelebrationBurst";
import { Loader2, Plus, Trash2, Check, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { apiUrl } from "@/lib/config";

interface Task {
  id: string;
  title: string;
  description?: string;
  category?: string;
  status: "pending" | "completed";
  user_id: string;
}

const CATEGORIES = ["GENERAL", "MENTAL HEALTH", "HEALTH", "WORK", "PRODUCTIVITY"];

function TasksPageContent() {
  const { userId, isLoading: isAuthLoading } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("MENTAL HEALTH");
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isPanelOpen, setPanelOpen] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const fetchTasks = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    try {
      const response = await fetch(apiUrl(`/api/tasks/user/${userId}`));
      if (response.ok) {
        const data = await response.json();
        setTasks(data.tasks || []);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) fetchTasks();
  }, [userId, fetchTasks]);

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !userId) return;

    const response = await fetch(apiUrl("/api/tasks"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTaskTitle,
        user_id: userId,
        category: selectedCategory,
      }),
    });
    if (response.ok) {
      setNewTaskTitle("");
      fetchTasks();
    }
  };

  const handleUpdateTask = async (task: Task, updates: Partial<Task>) => {
    if (!userId) return;

    const response = await fetch(apiUrl(`/api/tasks/${task.id}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...updates, user_id: userId }),
    });

    if (response.ok) {
      if (updates.status === "completed") {
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 1200);
      }
      fetchTasks();
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!userId) return;
    const response = await fetch(apiUrl(`/api/tasks/${taskId}`), {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId }),
    });

    if (response.ok) {
      fetchTasks();
    }
  };

  const handleGetSuggestion = async () => {
    if (!userId) return;
    setIsSuggesting(true);
    try {
      const response = await fetch(apiUrl(`/api/tasks/ai-suggestion/${userId}`));
      if (response.ok) {
        const data = await response.json();
        setNewTaskTitle(data.title);
      }
    } catch (error) {
      console.error("Failed to fetch AI suggestion:", error);
    } finally {
      setIsSuggesting(false);
    }
  };

  if (isAuthLoading || (isLoading && tasks.length === 0 && userId)) {
    return (
      <div className="flex h-screen w-full items-center justify-center text-white bg-[#070b11]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="h-screen w-full relative flex flex-col items-center justify-center text-white px-4">
        <AmbientCanvas />
        <div className="relative z-10 sanctuary-card p-8 text-center max-w-md space-y-4">
          <h2 className="font-serif text-3xl">Please log in</h2>
          <p className="text-sm text-slate-400">
            Log in to manage your mindful habits and daily streak.
          </p>
          <Link
            href="/login"
            className="inline-block rounded-full bg-emerald-400 text-[#051014] font-semibold py-2.5 px-6 text-sm"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const filteredTasks = tasks.filter((t) =>
    filter === "all" ? true : t.status === filter
  );
  const completedCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden text-slate-100">
      <CelebrationBurst active={showCelebration} />
      <AmbientCanvas />
      <LoggedInNavbar onProfileClick={() => setPanelOpen(true)} />

      <main className="relative z-10 mx-auto max-w-4xl pt-24 pb-12 px-4 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
              Habit &amp; Streak Engine
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-white mt-1">
              Your Wellness Habits
            </h1>
          </div>
          <div className="rounded-full bg-white/[0.05] border border-white/10 px-4 py-1.5 font-mono text-xs text-slate-300 self-start sm:self-auto">
            {completedCount} / {tasks.length} completed
          </div>
        </motion.div>

        <div className="sanctuary-card p-6 sm:p-7 space-y-5">
          {/* Add Goal Form */}
          <form onSubmit={handleAddTask} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a mindful goal or ask AI for an idea..."
                className="sanctuary-input flex-1"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleGetSuggestion}
                  disabled={isSuggesting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 px-4 py-2.5 text-xs font-medium text-amber-200 transition-colors disabled:opacity-60"
                >
                  {isSuggesting ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Sparkles size={15} className="text-amber-300" />
                  )}
                  <span>{isSuggesting ? "Thinking..." : "AI Suggest"}</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#051014] font-semibold px-5 py-2.5 text-xs transition-colors"
                >
                  <Plus size={16} />
                  <span>Add</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      "rounded-full px-3 py-1 font-mono text-[10px] transition-colors border",
                      selectedCategory === cat
                        ? "bg-emerald-400/20 border-emerald-400/50 text-emerald-200"
                        : "bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-slate-200"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex gap-1.5">
                {(["all", "pending", "completed"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs capitalize transition-colors",
                      filter === tab
                        ? "bg-white text-[#070b11] font-semibold"
                        : "bg-white/[0.05] text-slate-400 hover:text-white"
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* Tasks List */}
          <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
            <AnimatePresence>
              {filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    className="rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] p-3.5 flex items-center justify-between gap-4 transition-colors"
                  >
                    <div
                      className="flex items-center gap-3.5 flex-1 cursor-pointer min-w-0"
                      onClick={() =>
                        handleUpdateTask(task, {
                          status:
                            task.status === "completed"
                              ? "pending"
                              : "completed",
                        })
                      }
                    >
                      <span
                        className={cn(
                          "w-6 h-6 rounded-lg border flex-shrink-0 flex items-center justify-center transition-all",
                          task.status === "completed"
                            ? "border-emerald-400 bg-emerald-400 text-[#051014]"
                            : "border-white/30 hover:border-emerald-300"
                        )}
                      >
                        {task.status === "completed" && <Check size={14} />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "text-sm truncate",
                            task.status === "completed"
                              ? "line-through text-slate-500"
                              : "text-slate-100"
                          )}
                        >
                          {task.title}
                        </p>
                        {task.category && (
                          <span className="font-mono text-[10px] text-slate-400">
                            {task.category}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="text-slate-400 hover:text-red-400 transition-colors p-1.5 rounded-full hover:bg-white/5"
                      aria-label="Delete task"
                    >
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))
              ) : (
                <div className="py-12 text-center text-sm text-slate-400">
                  No {filter === "all" ? "" : filter} tasks yet. Add one above
                  or click <span className="text-amber-300">AI Suggest</span>.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <ProfileTaskPanel
        isOpen={isPanelOpen}
        onClose={() => setPanelOpen(false)}
      />
    </div>
  );
}

export default function TasksPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-full flex items-center justify-center bg-[#070b11] text-white">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <TasksPageContent />
    </Suspense>
  );
}
