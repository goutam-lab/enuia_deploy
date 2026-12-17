"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, UserPlus, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { apiUrl } from "@/lib/config";

interface UserProfileProps {
  user: {
    _id: string;
    username: string;
    full_name?: string;
    avatar?: string;
  } | null;
  onClose: () => void;
  currentUserId: string;
}

export default function UserProfile({
  user,
  onClose,
  currentUserId,
}: UserProfileProps) {
  const [sent, setSent] = useState(false);

  if (!user) {
    return null;
  }

  const handleSendRequest = async () => {
    if (!currentUserId || !user || sent) return;

    try {
      const res = await fetch(apiUrl("/api/friends/friend-request"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from_user_id: currentUserId,
          to_user_id: user._id,
        }),
      });
      if (res.ok) {
        setSent(true);
      }
    } catch (error) {
      console.error("Failed to send friend request:", error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 16 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
        className="sanctuary-card w-full max-w-md mx-auto p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X size={20} />
        </Button>

        <div className="flex flex-col items-center text-center">
          <Avatar className="w-24 h-24 mb-4 border-2 border-emerald-400/50">
            <AvatarImage
              src={user.avatar || "/placeholder-user.jpg"}
              alt={user.username}
            />
            <AvatarFallback className="text-2xl bg-emerald-500/20 text-emerald-200">
              {user.username?.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h2 className="font-serif text-3xl text-white">
            {user.full_name || user.username}
          </h2>
          <p className="text-slate-400 text-xs mt-1">@{user.username}</p>

          {user._id !== currentUserId && (
            <Button
              onClick={handleSendRequest}
              disabled={sent}
              className="mt-6"
            >
              {sent ? <Check size={16} /> : <UserPlus size={16} />}
              <span>{sent ? "Request Sent" : "Send Friend Request"}</span>
            </Button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
