"use client";

import React, { useState, useMemo, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Check,
  LogOut,
  Loader2,
  TrendingUp,
  ListTodo,
  CheckCircle2,
  Flame,
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { apiUrl } from "@/lib/config";

interface ProfileTaskPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Task {
  id: string;
  title: string;
  category?: string;
  status: "pending" | "completed";
  user_id: string;
}

interface User {
  _id: string;
  username: string;
  full_name?: string;
  avatar?: string;
  streak?: number;
  personality_type?: string;
}

const categoryColors: Record<string, string> = {
  HEALTH: "text-sky-300 bg-sky-500/15 border border-sky-400/30",
  WORK: "text-teal-300 bg-teal-500/15 border border-teal-400/30",
  "MENTAL HEALTH": "text-emerald-300 bg-emerald-500/15 border border-emerald-400/30",
  PRODUCTIVITY: "text-amber-300 bg-amber-500/15 border border-amber-400/30",
  GENERAL: "text-slate-200 bg-white/10 border border-white/15",
};

const StatCard = ({
  icon,
  label,
  value,
  colorClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  colorClass: string;
}) => (
  <div className="bg-white/[0.04] border border-white/[0.09] rounded-2xl p-4 flex-1">
    <div className="flex items-center gap-3">
      <div
        className={cn(
          "w-9 h-9 rounded-xl flex items-center justify-center",
          colorClass
        )}
      >
        {icon}
      </div>
      <div>
        <p className="text-slate-400 text-xs">{label}</p>
        <p className="text-white text-lg font-mono font-bold">{value}</p>
      </div>
    </div>
  </div>
);

export default function ProfileTaskPanel({
  isOpen,
  onClose,
}: ProfileTaskPanelProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [taskFilter, setTaskFilter] = useState<"all" | "pending" | "completed">(
    "all"
  );
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { userId } = useAuth();

  useEffect(() => {
    if (isOpen && userId) {
      const fetchData = async () => {
        setIsLoading(true);
        try {
          const [userRes, tasksRes] = await Promise.all([
            fetch(apiUrl(`/api/user/${userId}`)),
            fetch(apiUrl(`/api/tasks/user/${userId}`)),
          ]);
          if (userRes.ok) setUser(await userRes.json());
          if (tasksRes.ok) setTasks((await tasksRes.json()).tasks || []);
        } catch (error) {
          console.error("Failed to fetch panel data:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchData();
    }
  }, [isOpen, userId]);

  const handleTaskToggle = async (taskToToggle: Task) => {
    const newStatus =
      taskToToggle.status === "completed" ? "pending" : "completed";
    const originalTasks = tasks;
    setTasks(
      tasks.map((task) =>
        task.id === taskToToggle.id ? { ...task, status: newStatus } : task
      )
    );
    try {
      await fetch(apiUrl(`/api/tasks/${taskToToggle.id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, user_id: userId }),
      });
      if (newStatus === "completed" && userId) {
        const userRes = await fetch(apiUrl(`/api/user/${userId}`));
        if (userRes.ok) setUser(await userRes.json());
      }
    } catch (error) {
      console.error("Failed to update task:", error);
      setTasks(originalTasks);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("userId");
    router.push("/login");
    onClose();
  };

  const completedTasksCount = useMemo(
    () => tasks.filter((t) => t.status === "completed").length,
    [tasks]
  );
  const totalTasksCount = tasks.length;
  const progressPercentage =
    totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 0;

  const filteredTasks = useMemo(() => {
    if (taskFilter === "all") return tasks;
    return tasks.filter((t) => t.status === taskFilter);
  }, [tasks, taskFilter]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex justify-end"
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#0a1019]/95 backdrop-blur-2xl border-l border-white/[0.1] h-full flex flex-col text-white shadow-2xl"
          >
            <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl text-white">
                  Sanctuary Profile
                </h2>
                <p className="text-xs text-slate-400">
                  Progress, streak &amp; habits
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 transition-colors text-slate-300"
                aria-label="Close panel"
              >
                <X size={20} />
              </button>
            </div>

            {isLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
              </div>
            ) : (
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="flex-1 flex flex-col overflow-hidden"
              >
                <TabsList className="grid w-full grid-cols-2 bg-transparent p-2 border-b border-white/[0.08]">
                  <TabsTrigger
                    value="profile"
                    className="rounded-full text-xs text-slate-400 data-[state=active]:bg-emerald-400 data-[state=active]:text-[#051014] font-semibold"
                  >
                    Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value="tasks"
                    className="rounded-full text-xs text-slate-400 data-[state=active]:bg-emerald-400 data-[state=active]:text-[#051014] font-semibold"
                  >
                    Goals ({totalTasksCount})
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value="profile"
                  className="p-6 overflow-y-auto space-y-6 flex-1"
                >
                  {user && (
                    <div className="flex flex-col items-center text-center">
                      <Avatar className="h-20 w-20 border-2 border-emerald-400/50 mb-3">
                        <AvatarImage
                          src={user.avatar || "/placeholder-user.jpg"}
                        />
                        <AvatarFallback className="bg-emerald-500/20 text-emerald-200 text-xl">
                          {user.username.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <h3 className="text-xl font-semibold text-white">
                        {user.full_name || user.username}
                      </h3>
                      <p className="text-xs text-slate-400">@{user.username}</p>
                      {user.personality_type &&
                        user.personality_type !== "Unknown" && (
                          <span className="mt-2 rounded-full bg-emerald-400/15 border border-emerald-400/30 px-3 py-0.5 font-mono text-xs text-emerald-200">
                            {user.personality_type}
                          </span>
                        )}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <StatCard
                      icon={<Flame size={18} className="text-amber-300" />}
                      label="Daily Streak"
                      value={`${user?.streak || 0}d`}
                      colorClass="bg-amber-400/15"
                    />
                    <StatCard
                      icon={
                        <CheckCircle2 size={18} className="text-emerald-300" />
                      }
                      label="Completed"
                      value={`${completedTasksCount}/${totalTasksCount}`}
                      colorClass="bg-emerald-400/15"
                    />
                  </div>

                  <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 inline-flex items-center gap-1.5">
                        <TrendingUp size={14} className="text-emerald-300" />
                        Habit Completion
                      </span>
                      <span className="font-mono text-emerald-300 font-semibold">
                        {Math.round(progressPercentage)}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500"
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent
                  value="tasks"
                  className="p-6 overflow-y-auto space-y-4 flex-1"
                >
                  <div className="flex gap-2">
                    {(["all", "pending", "completed"] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setTaskFilter(f)}
                        className={cn(
                          "px-3 py-1 rounded-full text-xs capitalize transition-colors",
                          taskFilter === f
                            ? "bg-emerald-400 text-[#051014] font-semibold"
                            : "bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]"
                        )}
                      >
                        {f}
                      </button>
                    ))}
                  </div>

                  {filteredTasks.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 text-sm flex flex-col items-center gap-2">
                      <ListTodo size={26} />
                      <p>No {taskFilter === "all" ? "" : taskFilter} goals yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {filteredTasks.map((task) => {
                        const catKey = (task.category || "GENERAL").toUpperCase();
                        return (
                          <div
                            key={task.id}
                            onClick={() => handleTaskToggle(task)}
                            className="cursor-pointer rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] p-3.5 flex items-center justify-between gap-3 transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={cn(
                                  "w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors",
                                  task.status === "completed"
                                    ? "bg-emerald-400 border-emerald-400 text-[#051014]"
                                    : "border-white/30"
                                )}
                              >
                                {task.status === "completed" && (
                                  <Check size={13} />
                                )}
                              </span>
                              <span
                                className={cn(
                                  "text-sm truncate",
                                  task.status === "completed"
                                    ? "line-through text-slate-500"
                                    : "text-slate-100"
                                )}
                              >
                                {task.title}
                              </span>
                            </div>
                            <span
                              className={cn(
                                "text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0",
                                categoryColors[catKey] || categoryColors.GENERAL
                              )}
                            >
                              {catKey}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            )}

            <div className="p-5 border-t border-white/[0.08]">
              <button
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-red-200 py-2.5 text-sm font-medium transition-colors"
              >
                <LogOut size={16} />
                <span>Log Out</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
