"use client";

import React, { useState, useEffect, Suspense, useCallback } from "react";
import { LoggedInNavbar } from "@/components/LoggedInNavbar";
import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import {
  MessageSquare,
  ClipboardCheck,
  Globe,
  Loader2,
  Check,
  ArrowRight,
  Flame,
  Gamepad2,
  Users,
  ShieldAlert,
  PhoneCall,
  X,
} from "lucide-react";
import ProfileTaskPanel from "@/components/ProfileTaskPanel";
import { useAuth } from "@/hooks/use-auth";
import { AmbientCanvas } from "@/components/AmbientCanvas";
import { apiUrl } from "@/lib/config";

interface User {
  _id: string;
  username: string;
  full_name?: string;
  avatar?: string;
  streak?: number;
  personality_type?: string;
}

interface Task {
  id: string;
  title: string;
  status: "pending" | "completed";
}

interface HelplineContact {
  name: string;
  phone: string;
}

function HomePageContent() {
  const { userId, isLoading: isAuthLoading } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [pendingTasks, setPendingTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPanelOpen, setPanelOpen] = useState(false);
  const [safetyModal, setSafetyModal] = useState<{
    helplines: HelplineContact[];
    emergency: string;
  } | null>(null);

  const fetchData = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/home/${userId}`));
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setPendingTasks(data.pendingTasks || []);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!userId) {
      setIsLoading(false);
      return;
    }
    fetchData();
  }, [userId, isAuthLoading, fetchData]);

  const handleQuickComplete = async (taskId: string) => {
    if (!userId) return;
    try {
      const res = await fetch(apiUrl(`/api/tasks/${taskId}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed", user_id: userId }),
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to complete task:", error);
    }
  };

  const handleOpenSafety = async () => {
    if (!userId) return;
    try {
      const res = await fetch(apiUrl("/api/safety/risk-event"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          risk_level: "support_requested",
          message: "User opened crisis support resources from Sanctuary Home",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSafetyModal(data.data?.contacts || null);
      }
    } catch (error) {
      console.error("Failed to fetch support contacts:", error);
    }
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#070b11] text-white">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative h-screen w-full flex flex-col items-center justify-center text-white px-4">
        <AmbientCanvas />
        <div className="relative z-10 sanctuary-card p-8 text-center max-w-md space-y-4">
          <h2 className="font-serif text-3xl text-white">Session Expired</h2>
          <p className="text-sm text-slate-400">
            Please log in again to open your Eunoia sanctuary.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-400 text-[#051014] font-semibold px-6 py-2.5 text-sm hover:bg-emerald-300 transition-colors"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const displayName = user.full_name || user.username;
  const query = `?userId=${userId}`;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden text-slate-100">
      <AmbientCanvas />
      <LoggedInNavbar onProfileClick={() => setPanelOpen(true)} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-24 pb-16 space-y-8">
        {/* Hero Greeting Strip */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="sanctuary-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-emerald-400/40">
              <AvatarImage src={user.avatar || "/placeholder-user.jpg"} />
              <AvatarFallback className="bg-emerald-500/20 text-emerald-200 text-lg">
                {user.username.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-300">
                  Daily Sanctuary
                </span>
                {user.personality_type && user.personality_type !== "Unknown" && (
                  <span className="rounded-full bg-white/[0.08] border border-white/10 px-2.5 py-0.5 font-mono text-[11px] text-slate-200">
                    {user.personality_type}
                  </span>
                )}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-white mt-1">
                Welcome back, {displayName}
              </h1>
              <p className="text-sm text-slate-400">
                Take one mindful breath—choose where to focus your energy today.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-2xl bg-amber-400/10 border border-amber-400/25 px-4 py-2.5">
              <Flame className="text-amber-300" size={20} />
              <div>
                <p className="font-mono text-lg font-bold text-white leading-none">
                  {user.streak || 0}d
                </p>
                <p className="text-[11px] text-amber-200/80">Day Streak</p>
              </div>
            </div>

            <button
              onClick={handleOpenSafety}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-4 py-3 text-xs font-medium text-slate-200 transition-colors"
            >
              <ShieldAlert size={16} className="text-emerald-300" />
              <span>Support Helplines</span>
            </button>
          </div>
        </motion.section>

        {/* Bento Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pending Tasks Panel */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="lg:col-span-5 sanctuary-card p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-serif text-2xl text-white">
                    Today&rsquo;s Micro-Goals
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tap any goal to complete and grow your streak
                  </p>
                </div>
                <Link
                  href={`/tasks${query}`}
                  className="text-xs font-medium text-emerald-300 hover:underline inline-flex items-center gap-1"
                >
                  All <ArrowRight size={13} />
                </Link>
              </div>

              {pendingTasks.length > 0 ? (
                <div className="space-y-2.5">
                  {pendingTasks.map((task) => (
                    <button
                      key={task.id}
                      onClick={() => handleQuickComplete(task.id)}
                      className="w-full text-left flex items-center gap-3 rounded-2xl bg-white/[0.04] hover:bg-emerald-400/10 border border-white/[0.08] hover:border-emerald-400/35 p-3.5 transition-all group"
                    >
                      <span className="h-5 w-5 rounded-md border border-white/30 group-hover:border-emerald-400 flex items-center justify-center shrink-0">
                        <Check
                          size={12}
                          className="text-emerald-300 opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                      </span>
                      <span className="text-sm text-slate-200 truncate">
                        {task.title}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-white/[0.03] border border-dashed border-white/10 p-6 text-center">
                  <p className="text-sm text-slate-300">
                    All caught up for now.
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Ask MindfulAI or Habits to suggest a fresh mindful step.
                  </p>
                </div>
              )}
            </div>

            <Link
              href={`/tasks${query}`}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 py-2.5 text-sm font-medium text-white transition-colors"
            >
              <ClipboardCheck size={16} className="text-emerald-300" />
              <span>Manage Habits &amp; AI Suggestions</span>
            </Link>
          </motion.section>

          {/* Primary Action Destinations */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                title: "MindfulAI Companion",
                desc: "Stream empathetic reflections grounded in RAG memory.",
                href: `/chatbot${query}`,
                icon: MessageSquare,
                accent: "text-emerald-300 bg-emerald-400/15 border-emerald-400/30",
              },
              {
                title: "Cognitive Calm Game",
                desc: "5-level visual disorder assessment and awareness check.",
                href: `/game/intro${query}`,
                icon: Gamepad2,
                accent: "text-teal-300 bg-teal-400/15 border-teal-400/30",
              },
              {
                title: "Community Circle",
                desc: "Share reflections and encourage peers in real time.",
                href: `/community${query}`,
                icon: Globe,
                accent: "text-amber-300 bg-amber-400/15 border-amber-400/30",
              },
              {
                title: "Friends & Connections",
                desc: "Search peers, respond to requests, and stay connected.",
                href: `/friends${query}`,
                icon: Users,
                accent: "text-sky-300 bg-sky-400/15 border-sky-400/30",
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <Link key={card.title} href={card.href}>
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + i * 0.05 }}
                    whileHover={{ y: -4 }}
                    className="sanctuary-card p-6 h-full flex flex-col justify-between hover:border-emerald-400/30 transition-all"
                  >
                    <div>
                      <div
                        className={`h-11 w-11 rounded-2xl border flex items-center justify-center mb-4 ${card.accent}`}
                      >
                        <Icon size={20} />
                      </div>
                      <h3 className="text-lg font-semibold text-white">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-end text-emerald-300 text-xs font-medium gap-1">
                      <span>Open</span>
                      <ArrowRight size={14} />
                    </div>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>

      {/* Safety Contacts Modal */}
      {safetyModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSafetyModal(null)}
        >
          <div
            className="sanctuary-card p-6 sm:p-7 max-w-md w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-white">
                Immediate Support
              </h3>
              <button
                onClick={() => setSafetyModal(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-xs text-slate-300">
              If you&rsquo;re feeling overwhelmed or unsafe, please reach out to
              a trusted person or trained responder right away.
            </p>
            <div className="space-y-2.5">
              {safetyModal.helplines.map((h) => (
                <div
                  key={h.name}
                  className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{h.name}</p>
                    <p className="font-mono text-xs text-emerald-300">
                      {h.phone}
                    </p>
                  </div>
                  <PhoneCall size={18} className="text-emerald-300" />
                </div>
              ))}
              <div className="rounded-2xl bg-amber-400/10 border border-amber-400/25 p-3.5 text-xs text-amber-200 font-medium">
                {safetyModal.emergency}
              </div>
            </div>
          </div>
        </div>
      )}

      <ProfileTaskPanel
        isOpen={isPanelOpen}
        onClose={() => setPanelOpen(false)}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-full items-center justify-center bg-[#070b11] text-white">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
        </div>
      }
    >
      <HomePageContent />
    </Suspense>
  );
}
