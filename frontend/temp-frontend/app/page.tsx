"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Flame,
  Gamepad2,
  HeartHandshake,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Wind,
} from "lucide-react";
import { AmbientCanvas } from "@/components/AmbientCanvas";

const BREATH_PHASES = [
  { label: "Inhale slowly", duration: "4s", scale: 1.18 },
  { label: "Hold gently", duration: "4s", scale: 1.18 },
  { label: "Exhale tension", duration: "4s", scale: 0.92 },
];

export default function LandingPage() {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [activePreview, setActivePreview] = useState<"ai" | "habits" | "game">(
    "ai"
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % BREATH_PHASES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const currentPhase = BREATH_PHASES[phaseIdx];

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden text-slate-100">
      <AmbientCanvas intensity="vivid" />

      {/* Floating Navigation */}
      <header className="fixed top-4 left-0 right-0 z-50 px-4">
        <div className="mx-auto max-w-6xl flex items-center justify-between rounded-full bg-[#0a1019]/75 backdrop-blur-2xl border border-white/[0.1] px-5 py-2.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)]">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
            <span className="font-serif italic text-2xl tracking-wide text-white">
              Eunoia
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300">
            <a
              href="#pillars"
              className="hover:text-emerald-300 transition-colors"
            >
              Sanctuary Tools
            </a>
            <a
              href="#rhythm"
              className="hover:text-emerald-300 transition-colors"
            >
              How It Works
            </a>
            <a
              href="#safety"
              className="hover:text-emerald-300 transition-colors"
            >
              Crisis Support
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-1.5 rounded-full text-sm font-medium text-slate-200 hover:bg-white/[0.08] transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="px-4 py-1.5 rounded-full text-sm font-semibold bg-emerald-400 text-[#051014] hover:bg-emerald-300 transition-colors shadow-[0_0_24px_rgba(52,211,153,0.4)]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 pt-32 pb-20 lg:pt-40 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Editorial Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-7"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full bg-emerald-400/10 border border-emerald-400/25 px-4 py-1.5 text-xs font-medium text-emerald-200">
              <Sparkles size={14} className="text-emerald-300" />
              <span>RAG-Grounded Companion · Confidential · Built for Youth</span>
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[1.03] tracking-tight text-white">
              A quiet sanctuary{" "}
              <span className="italic text-emerald-300">for minds</span> in
              motion.
            </h1>

            <p className="text-base sm:text-lg text-slate-300/90 max-w-xl leading-relaxed">
              Eunoia pairs empathetic AI reflection grounded in mental-health
              literature with cognitive assessment games, streak-driven micro
              habits, and a real-time peer support circle.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/signup"
                className="group inline-flex items-center gap-2.5 rounded-full bg-emerald-400 px-7 py-3.5 text-sm sm:text-base font-semibold text-[#051014] shadow-[0_12px_40px_-8px_rgba(52,211,153,0.65)] hover:bg-emerald-300 transition-all"
              >
                <span>Begin Your Sanctuary</span>
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/personality-test"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm sm:text-base font-medium text-slate-100 hover:bg-white/[0.1] backdrop-blur-xl transition-all"
              >
                <Brain size={18} className="text-emerald-300" />
                <span>Try MBTI Check</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg border-t border-white/[0.08]">
              <div>
                <p className="font-mono text-xl font-semibold text-white">
                  28-pt
                </p>
                <p className="text-xs text-slate-400">Personality Calibration</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-emerald-300">
                  Live RAG
                </p>
                <p className="text-xs text-slate-400">Memory &amp; Guidance</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-amber-300">
                  5-Level
                </p>
                <p className="text-xs text-slate-400">Cognitive Calm Check</p>
              </div>
            </div>
          </motion.div>

          {/* Interactive Sanctuary Orb & Preview Deck */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="sanctuary-card p-6 sm:p-7 relative overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-300/90">
                  <Wind size={14} />
                  <span>Live Pacer</span>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  4 · 4 · 4 Box Rhythm
                </span>
              </div>

              {/* Breathing Orb */}
              <div className="relative flex flex-col items-center justify-center py-6">
                <motion.div
                  animate={{ scale: currentPhase.scale }}
                  transition={{ duration: 3.6, ease: "easeInOut" }}
                  className="relative flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400/25 via-teal-400/15 to-amber-300/10 border border-emerald-300/35 shadow-[0_0_80px_rgba(52,211,153,0.28)]"
                >
                  <div className="h-24 w-24 rounded-full bg-emerald-400/20 backdrop-blur-md border border-emerald-300/40 flex flex-col items-center justify-center text-center px-2">
                    <span className="font-serif italic text-lg text-white">
                      {currentPhase.label}
                    </span>
                    <span className="font-mono text-[11px] text-emerald-200/80">
                      {currentPhase.duration}
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Interactive Module Preview Switcher */}
              <div className="mt-4 pt-5 border-t border-white/[0.08]">
                <div className="flex gap-1.5 mb-3">
                  {(
                    [
                      { key: "ai", label: "MindfulAI" },
                      { key: "habits", label: "Streaks" },
                      { key: "game", label: "OCD Calm" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActivePreview(tab.key)}
                      className={`flex-1 rounded-full py-1.5 text-xs font-medium transition-all ${
                        activePreview === tab.key
                          ? "bg-emerald-400/20 text-emerald-200 border border-emerald-400/40"
                          : "bg-white/[0.03] text-slate-400 hover:text-slate-200 border border-transparent"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activePreview === "ai" && (
                  <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5 text-xs space-y-1.5">
                    <p className="text-emerald-300 font-medium">
                      MindfulAI · Adapted to your MBTI
                    </p>
                    <p className="text-slate-300 leading-relaxed">
                      &ldquo;Notice the weight in your shoulders right now.
                      Let&rsquo;s break today down into one small 5-minute
                      win.&rdquo;
                    </p>
                  </div>
                )}
                {activePreview === "habits" && (
                  <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5 text-xs flex items-center justify-between">
                    <div>
                      <p className="text-amber-300 font-medium flex items-center gap-1.5">
                        <Flame size={14} /> Daily Streak Engine
                      </p>
                      <p className="text-slate-300 mt-1">
                        AI-suggested tasks tailored to your routine.
                      </p>
                    </div>
                    <span className="font-mono text-lg font-bold text-amber-300">
                      +1d
                    </span>
                  </div>
                )}
                {activePreview === "game" && (
                  <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5 text-xs space-y-1.5">
                    <p className="text-teal-300 font-medium">
                      Visual Trigger Assessment
                    </p>
                    <p className="text-slate-300 leading-relaxed">
                      5 progressive spatial scenes measure calm &amp; order
                      sensitivity in under two minutes.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bento Features Section */}
      <section id="pillars" className="relative z-10 mx-auto max-w-6xl px-4 py-16">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
              Four Pillars
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl text-white mt-2">
              Designed around how healing actually feels.
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-sm">
            Every tool shares context—your personality type, past reflections,
            and daily momentum flow smoothly together.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-7 sanctuary-card p-7 hover:border-emerald-400/30 transition-colors">
            <div className="h-11 w-11 rounded-2xl bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 mb-5">
              <MessageSquareHeart size={22} />
            </div>
            <h3 className="text-xl font-semibold text-white">
              MindfulAI with Pinecone Memory
            </h3>
            <p className="text-sm text-slate-300/85 mt-2 leading-relaxed">
              Streams real-time responses backed by trusted mental health
              knowledge and your own conversation history—personalized to your
              personality profile.
            </p>
          </div>

          <div className="md:col-span-5 sanctuary-card p-7 hover:border-teal-400/30 transition-colors">
            <div className="h-11 w-11 rounded-2xl bg-teal-400/15 border border-teal-400/30 flex items-center justify-center text-teal-300 mb-5">
              <Gamepad2 size={22} />
            </div>
            <h3 className="text-xl font-semibold text-white">
              Cognitive Trigger Game
            </h3>
            <p className="text-sm text-slate-300/85 mt-2 leading-relaxed">
              Interactive 5-stage visual disorder observation that gently maps
              comfort, attention, and organizational sensitivity.
            </p>
          </div>

          <div className="md:col-span-5 sanctuary-card p-7 hover:border-amber-400/30 transition-colors">
            <div className="h-11 w-11 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300 mb-5">
              <Flame size={22} />
            </div>
            <h3 className="text-xl font-semibold text-white">
              AI Habit &amp; Streak Engine
            </h3>
            <p className="text-sm text-slate-300/85 mt-2 leading-relaxed">
              Turn overwhelm into tiny doable steps. Get instant AI task
              suggestions and build momentum with daily streaks.
            </p>
          </div>

          <div className="md:col-span-7 sanctuary-card p-7 hover:border-emerald-400/30 transition-colors">
            <div className="h-11 w-11 rounded-2xl bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 mb-5">
              <HeartHandshake size={22} />
            </div>
            <h3 className="text-xl font-semibold text-white">
              Real-Time Peer Community &amp; Friends
            </h3>
            <p className="text-sm text-slate-300/85 mt-2 leading-relaxed">
              Share reflections, encourage peers with live Socket.IO updates,
              and build an intentional circle of supportive friends.
            </p>
          </div>
        </div>
      </section>

      {/* Onboarding Rhythm Section */}
      <section id="rhythm" className="relative z-10 mx-auto max-w-6xl px-4 py-12">
        <div className="sanctuary-card p-8 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
                Guided Onboarding
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-white mt-1">
                From signup to your personalized sanctuary in 5 gentle steps.
              </h2>
            </div>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-white text-[#070b11] px-5 py-2.5 text-sm font-semibold hover:bg-emerald-200 transition-colors shrink-0"
            >
              <span>Create Account</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { step: "01", title: "MBTI Calibration", desc: "28 mindful prompts" },
              { step: "02", title: "First Reflection", desc: "Guided MindfulAI chat" },
              { step: "03", title: "Visual Check", desc: "Assigned calm game" },
              { step: "04", title: "First Micro Goal", desc: "Set one daily win" },
              { step: "05", title: "Say Hello", desc: "Join the community" },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4"
              >
                <span className="font-mono text-xs text-emerald-300">
                  STEP {item.step}
                </span>
                <p className="font-semibold text-white mt-1">{item.title}</p>
                <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety Footer */}
      <footer id="safety" className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-14">
        <div className="rounded-3xl bg-emerald-950/35 border border-emerald-400/20 px-6 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck size={22} className="text-emerald-300 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-300">
              <p className="font-semibold text-white">
                Need immediate human support?
              </p>
              <p className="text-slate-400 mt-0.5">
                Eunoia is a wellness companion, not a substitute for clinical
                care. KIRAN Helpline: <span className="font-mono text-emerald-300">1800-599-0019</span> · Vandrevala: <span className="font-mono text-emerald-300">1860-2662-345</span> · Emergency: <span className="font-mono text-emerald-300">112</span>
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500 shrink-0">
            © {new Date().getFullYear()} Eunoia Sanctuary
          </p>
        </div>
      </footer>
    </main>
  );
}
