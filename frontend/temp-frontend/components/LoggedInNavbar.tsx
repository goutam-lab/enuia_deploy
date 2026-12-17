"use client";

import Link from "next/link";
import { useSearchParams, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  User,
  MessageSquare,
  ClipboardCheck,
  Home,
  Globe,
  Users,
  Gamepad2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

export function LoggedInNavbar({
  onProfileClick,
}: {
  onProfileClick?: () => void;
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [resolvedUserId, setResolvedUserId] = useState<string>("");

  useEffect(() => {
    const fromParam = searchParams.get("userId");
    const fromStorage =
      typeof window !== "undefined" ? sessionStorage.getItem("userId") : null;
    setResolvedUserId(fromParam || fromStorage || "");
  }, [searchParams]);

  const querySuffix = resolvedUserId ? `?userId=${resolvedUserId}` : "";

  const navLinks = [
    { name: "Sanctuary", path: "/home", icon: Home },
    { name: "MindfulAI", path: "/chatbot", icon: MessageSquare },
    { name: "Habits", path: "/tasks", icon: ClipboardCheck },
    { name: "Community", path: "/community", icon: Globe },
    { name: "Friends", path: "/friends", icon: Users },
    { name: "Focus Game", path: "/game/intro", icon: Gamepad2 },
  ];

  return (
    <div className="fixed top-4 left-0 right-0 z-50 flex justify-center px-3 pointer-events-none">
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 140, damping: 20 }}
        className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-[#0a1019]/80 backdrop-blur-2xl rounded-full border border-white/[0.12] shadow-[0_16px_50px_-12px_rgba(0,0,0,0.85)] px-3 py-1.5 max-w-full overflow-x-auto"
      >
        <Link
          href={`/home${querySuffix}`}
          className="flex items-center gap-2 pl-2 pr-3 py-1 shrink-0"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
          <span className="font-serif italic text-xl tracking-wide text-white">
            Eunoia
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive =
              pathname === link.path ||
              (link.path === "/game/intro" && pathname.startsWith("/game"));
            return (
              <Link key={link.name} href={`${link.path}${querySuffix}`}>
                <div
                  className={cn(
                    "relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap",
                    isActive
                      ? "text-[#051014] bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.45)]"
                      : "text-slate-300 hover:text-white hover:bg-white/[0.08]"
                  )}
                >
                  <Icon size={16} />
                  <span className="hidden md:inline">{link.name}</span>
                </div>
              </Link>
            );
          })}
        </div>

        {onProfileClick && (
          <button
            onClick={onProfileClick}
            aria-label="Open profile and progress panel"
            className="ml-1 h-8 w-8 shrink-0 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center text-slate-200 hover:bg-emerald-400/20 hover:border-emerald-400/40 hover:text-emerald-200 transition-colors"
          >
            <User size={16} />
          </button>
        )}
      </motion.nav>
    </div>
  );
}
