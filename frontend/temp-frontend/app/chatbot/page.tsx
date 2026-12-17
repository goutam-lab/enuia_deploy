"use client";

import React, { useState, Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import ChatArea from "@/components/ChatArea";
import ProfileTaskPanel from "@/components/ProfileTaskPanel";
import { LoggedInNavbar } from "@/components/LoggedInNavbar";
import { AmbientCanvas } from "@/components/AmbientCanvas";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, PanelLeft } from "lucide-react";

function ChatbotPageContent() {
  const { userId, isLoading } = useAuth();
  const [isPanelOpen, setPanelOpen] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [refreshHistoryKey, setRefreshHistoryKey] = useState(Date.now());

  const handleNewChat = () => {
    setConversationId(null);
    setMobileHistoryOpen(false);
  };

  const handleSelectConversation = (id: string) => {
    setConversationId(id);
    setMobileHistoryOpen(false);
  };

  const handleConversationStarted = (newConversationId: string) => {
    setConversationId(newConversationId);
    setRefreshHistoryKey(Date.now());
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#070b11]">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!userId) {
    return null;
  }

  return (
    <div className="h-[100dvh] w-full relative overflow-hidden">
      <AmbientCanvas />
      <LoggedInNavbar onProfileClick={() => setPanelOpen(true)} />

      <main className="relative z-10 flex h-full w-full max-w-7xl mx-auto px-4 pb-4 pt-20 gap-4">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex md:flex-shrink-0 h-full">
          <Sidebar
            userId={userId}
            activeConversationId={conversationId}
            onNewChat={handleNewChat}
            onSelectConversation={handleSelectConversation}
            refreshTrigger={refreshHistoryKey}
          />
        </div>

        {/* Mobile History Drawer */}
        {mobileHistoryOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm md:hidden flex p-4"
            onClick={() => setMobileHistoryOpen(false)}
          >
            <div
              className="h-full max-w-xs w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Sidebar
                userId={userId}
                activeConversationId={conversationId}
                onNewChat={handleNewChat}
                onSelectConversation={handleSelectConversation}
                refreshTrigger={refreshHistoryKey}
              />
            </div>
          </div>
        )}

        {/* Chat Workspace */}
        <div className="flex-1 flex flex-col h-full min-w-0 gap-2">
          <div className="md:hidden flex items-center justify-between">
            <button
              onClick={() => setMobileHistoryOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/15 px-3.5 py-1.5 text-xs text-slate-200"
            >
              <PanelLeft size={14} />
              <span>Conversations</span>
            </button>
          </div>
          <div className="flex-1 min-h-0">
            <ChatArea
              key={conversationId || "new-chat"}
              userId={userId}
              conversationId={conversationId}
              onConversationStarted={handleConversationStarted}
            />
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

export default function ChatbotPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-full flex items-center justify-center bg-[#070b11] text-white">
          <Loader2 className="h-9 w-9 animate-spin text-emerald-400" />
        </div>
      }
    >
      <ChatbotPageContent />
    </Suspense>
  );
}
