"use client";

import { MessageSquare, Plus, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/config";
import { cn } from "@/lib/utils";

interface HistoryItem {
  conversation_id: string;
  title: string;
}

interface SidebarProps {
  userId: string;
  activeConversationId?: string | null;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  refreshTrigger: number;
}

export default function Sidebar({
  userId,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  refreshTrigger,
}: SidebarProps) {
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!userId) return;
      setIsLoading(true);
      try {
        const response = await fetch(apiUrl(`/api/chat/history/${userId}`));
        if (!response.ok) {
          throw new Error("Failed to fetch chat history");
        }
        const data = await response.json();
        setHistoryItems(data.history || []);
      } catch (error) {
        console.error("Error fetching history:", error);
        setHistoryItems([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [userId, refreshTrigger]);

  return (
    <aside className="w-72 sanctuary-card text-white p-4 flex flex-col h-full">
      <button
        onClick={onNewChat}
        className="flex items-center justify-between px-4 py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#051014] font-semibold text-sm transition-colors shadow-[0_8px_24px_-8px_rgba(52,211,153,0.5)]"
      >
        <span className="inline-flex items-center gap-2">
          <Sparkles size={16} />
          <span>New Reflection</span>
        </span>
        <Plus size={18} />
      </button>

      <div className="mt-6 flex-grow overflow-y-auto pr-1">
        <h2 className="font-mono text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2.5 px-2">
          Past Sessions
        </h2>
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-9 rounded-xl bg-white/[0.05] animate-pulse"
              />
            ))}
          </div>
        ) : historyItems.length > 0 ? (
          <ul className="space-y-1">
            {historyItems.map((item) => {
              const isSelected = activeConversationId === item.conversation_id;
              return (
                <li
                  key={item.conversation_id}
                  onClick={() => onSelectConversation(item.conversation_id)}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-all text-sm",
                    isSelected
                      ? "bg-emerald-400/15 border border-emerald-400/35 text-emerald-200"
                      : "text-slate-300 hover:bg-white/[0.06] border border-transparent"
                  )}
                >
                  <MessageSquare
                    size={15}
                    className={cn(
                      "shrink-0",
                      isSelected ? "text-emerald-300" : "text-slate-400"
                    )}
                  />
                  <span className="truncate">{item.title}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs text-slate-400 px-2 py-3">
            Your reflections will appear here once you start chatting.
          </p>
        )}
      </div>

      <div className="border-t border-white/[0.08] pt-3 px-2">
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Memory-enabled via Pinecone + OpenRouter. Private to your account.
        </p>
      </div>
    </aside>
  );
}
