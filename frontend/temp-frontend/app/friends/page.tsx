"use client";

import React, { useState, useEffect, Suspense, FormEvent, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoggedInNavbar } from "@/components/LoggedInNavbar";
import { UserPlus, Check, X, Search, Loader2 } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import UserProfile from "@/components/UserProfile";
import ProfileTaskPanel from "@/components/ProfileTaskPanel";
import { AmbientCanvas } from "@/components/AmbientCanvas";
import { useAuth } from "@/hooks/use-auth";
import { apiUrl } from "@/lib/config";

interface User {
  _id: string;
  username: string;
  full_name?: string;
  avatar?: string;
}

const FriendsPageComponent = () => {
  const { userId, isLoading: authLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [friends, setFriends] = useState<User[]>([]);
  const [friendRequests, setFriendRequests] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isPanelOpen, setPanelOpen] = useState(false);

  const fetchFriends = useCallback(async () => {
    if (!userId) return;
    const res = await fetch(apiUrl(`/api/friends/friends/${userId}`));
    if (res.ok) {
      const data = await res.json();
      setFriends(data.friends || []);
    }
  }, [userId]);

  const fetchFriendRequests = useCallback(async () => {
    if (!userId) return;
    const res = await fetch(apiUrl(`/api/friends/friend-requests/${userId}`));
    if (res.ok) {
      const data = await res.json();
      setFriendRequests(data.requests || []);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchFriends();
      fetchFriendRequests();
    }
  }, [userId, fetchFriends, fetchFriendRequests]);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim() || !userId) return;
    setIsLoading(true);
    try {
      const res = await fetch(
        apiUrl(
          `/api/friends/search?q=${encodeURIComponent(searchTerm)}&userId=${userId}`
        )
      );
      const data = await res.json();
      setSearchResults(data.users || []);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendRequest = async (toUserId: string) => {
    if (!userId) return;
    await fetch(apiUrl("/api/friends/friend-request"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from_user_id: userId, to_user_id: toUserId }),
    });
    setSearchResults((prev) => prev.filter((u) => u._id !== toUserId));
  };

  const handleRespondRequest = async (
    senderId: string,
    action: "accept" | "decline"
  ) => {
    if (!userId) return;
    await fetch(apiUrl("/api/friends/friend-request/respond"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipient_id: userId,
        sender_id: senderId,
        action,
      }),
    });
    fetchFriendRequests();
    if (action === "accept") {
      fetchFriends();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070b11]">
        <Loader2 className="w-9 h-9 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden text-slate-100">
      <AmbientCanvas />
      <LoggedInNavbar onProfileClick={() => setPanelOpen(true)} />

      <main className="relative z-10 mx-auto max-w-6xl pt-24 pb-12 px-4 space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
            Support Network
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-white mt-1">
            Friends &amp; Connections
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Friends List */}
          <div className="md:col-span-2 sanctuary-card p-6 flex flex-col min-h-[420px]">
            <h2 className="font-serif text-2xl text-white mb-4">
              Your Circle ({friends.length})
            </h2>
            <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
              {friends.length > 0 ? (
                friends.map((user) => (
                  <motion.div
                    key={user._id}
                    whileHover={{ x: 4 }}
                    onClick={() => setSelectedUser(user)}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <Avatar className="border border-emerald-400/30">
                        <AvatarImage
                          src={user.avatar || "/placeholder-user.jpg"}
                        />
                        <AvatarFallback>
                          {user.username.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-white text-sm">
                          {user.full_name || user.username}
                        </p>
                        <p className="text-xs text-slate-400">
                          @{user.username}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center text-slate-400 py-16 text-sm">
                  <p>Your circle is empty right now.</p>
                  <p className="text-xs mt-1">
                    Search by username on the right to connect with peers.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Search & Requests */}
          <div className="md:col-span-1 flex flex-col gap-6">
            <div className="sanctuary-card p-6">
              <h2 className="font-serif text-2xl text-white mb-4">
                Find Peers
              </h2>
              <form onSubmit={handleSearch} className="relative mb-4">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search username..."
                  className="sanctuary-input pl-10"
                />
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
              </form>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {isLoading ? (
                  <Loader2 className="animate-spin mx-auto text-emerald-400 my-4" />
                ) : (
                  searchResults.map((user) => (
                    <div
                      key={user._id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08]"
                    >
                      <span
                        onClick={() => setSelectedUser(user)}
                        className="cursor-pointer text-sm text-slate-200 hover:text-emerald-300 truncate"
                      >
                        @{user.username}
                      </span>
                      <button
                        onClick={() => handleSendRequest(user._id)}
                        className="p-1.5 rounded-full bg-emerald-400/15 hover:bg-emerald-400/30 text-emerald-300 transition-colors"
                        aria-label="Send friend request"
                      >
                        <UserPlus size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="sanctuary-card p-6 flex-1">
              <h2 className="font-serif text-2xl text-white mb-4">
                Requests ({friendRequests.length})
              </h2>
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {friendRequests.length > 0 ? (
                  friendRequests.map((user) => (
                    <div
                      key={user._id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08]"
                    >
                      <span
                        onClick={() => setSelectedUser(user)}
                        className="cursor-pointer text-sm text-slate-200 truncate"
                      >
                        @{user.username}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleRespondRequest(user._id, "accept")}
                          className="p-1.5 bg-emerald-400/20 hover:bg-emerald-400/35 rounded-full text-emerald-300 transition-colors"
                          aria-label="Accept"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          onClick={() =>
                            handleRespondRequest(user._id, "decline")
                          }
                          className="p-1.5 bg-red-500/20 hover:bg-red-500/35 rounded-full text-red-300 transition-colors"
                          aria-label="Decline"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-slate-400 text-xs py-6">
                    No pending requests.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {selectedUser && (
          <UserProfile
            user={selectedUser}
            onClose={() => setSelectedUser(null)}
            currentUserId={userId || ""}
          />
        )}
      </AnimatePresence>

      <ProfileTaskPanel
        isOpen={isPanelOpen}
        onClose={() => setPanelOpen(false)}
      />
    </div>
  );
};

export default function FriendsPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#070b11] min-h-screen flex items-center justify-center text-white">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <FriendsPageComponent />
    </Suspense>
  );
}
