"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, Send, Trash2, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { API_BASE_URL, apiUrl } from "@/lib/config";

interface User {
  _id: string;
  username: string;
  full_name?: string;
  avatar?: string;
}

interface Comment {
  _id: string;
  user_id: string;
  text: string;
  created_at: string;
  user?: User;
}

interface Post {
  _id: string;
  user_id: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  likes: string[];
  comments: Comment[];
  user?: User;
}

interface CommunityPostProps {
  post: Post;
  currentUserId: string;
  onProfileClick: (user: User) => void;
  onDelete: (postId: string) => void;
}

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (Number.isNaN(diffInSeconds) || diffInSeconds < 60) return "Just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  return `${Math.floor(diffInHours / 24)}d ago`;
};

export default function CommunityPost({
  post,
  currentUserId,
  onProfileClick,
  onDelete,
}: CommunityPostProps) {
  const user = post.user || {
    _id: post.user_id,
    username: "Unknown",
    avatar: "/placeholder-user.jpg",
  };
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [copied, setCopied] = useState(false);
  const isOwner = post.user_id === currentUserId;
  const isLiked = post.likes.includes(currentUserId);

  const handleLike = async () => {
    try {
      await fetch(apiUrl(`/api/community/posts/${post._id}/like`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: currentUserId }),
      });
    } catch (error) {
      console.error("Failed to like post:", error);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await fetch(apiUrl(`/api/community/posts/${post._id}/comment`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: commentText, user_id: currentUserId }),
      });
      setCommentText("");
    } catch (error) {
      console.error("Failed to add comment:", error);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(post.content).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <motion.div
      layout
      className="sanctuary-card p-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-start mb-4">
        <div className="flex items-center flex-1">
          <Avatar
            className="w-11 h-11 cursor-pointer border border-emerald-400/30"
            onClick={() => onProfileClick(user)}
          >
            <AvatarImage src={user.avatar || "/placeholder-user.jpg"} alt={user.username} />
            <AvatarFallback className="bg-emerald-500/20 text-emerald-200">
              {user.username?.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="ml-3.5">
            <p
              className="font-semibold text-white cursor-pointer hover:text-emerald-300 transition-colors"
              onClick={() => onProfileClick(user)}
            >
              {user.full_name || user.username}
            </p>
            <p className="text-slate-400 text-xs">
              @{user.username} · {formatTimeAgo(post.createdAt)}
            </p>
          </div>
        </div>
        {isOwner && (
          <Button
            variant="ghost"
            size="icon"
            className="text-slate-400 hover:text-red-400 w-8 h-8"
            onClick={() => onDelete(post._id)}
          >
            <Trash2 size={16} />
          </Button>
        )}
      </div>

      <p className="text-slate-200 text-sm sm:text-base leading-relaxed mb-4 whitespace-pre-wrap">
        {post.content}
      </p>

      {post.imageUrl && (
        <div className="mb-4 rounded-2xl overflow-hidden border border-white/10">
          <img
            src={
              post.imageUrl.startsWith("http")
                ? post.imageUrl
                : `${API_BASE_URL}${post.imageUrl}`
            }
            alt="Post attachment"
            className="w-full h-auto max-h-[380px] object-cover"
          />
        </div>
      )}

      <div className="flex items-center justify-between text-slate-400 border-t border-white/[0.08] pt-3">
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "flex items-center gap-2 hover:bg-white/10",
            isLiked && "text-rose-400 hover:text-rose-300"
          )}
          onClick={handleLike}
        >
          <Heart size={16} className={cn(isLiked && "fill-rose-400")} />
          <span className="font-mono text-xs">{post.likes.length}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2 hover:bg-white/10"
          onClick={() => setShowCommentInput(!showCommentInput)}
        >
          <MessageCircle size={16} />
          <span className="font-mono text-xs">{post.comments.length}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2 hover:bg-white/10"
          onClick={handleShare}
        >
          {copied ? <Check size={16} className="text-emerald-300" /> : <Share2 size={16} />}
          <span className="text-xs">{copied ? "Copied" : "Copy"}</span>
        </Button>
      </div>

      <AnimatePresence>
        {showCommentInput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 overflow-hidden"
          >
            <form
              onSubmit={handleCommentSubmit}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a supportive reply..."
                className="sanctuary-input py-2.5"
              />
              <Button type="submit" size="icon" className="shrink-0">
                <Send size={16} />
              </Button>
            </form>
            <div className="mt-4 space-y-2.5">
              {post.comments.map((comment) => (
                <div
                  key={comment._id}
                  className="flex items-start gap-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] p-3"
                >
                  <Avatar className="w-7 h-7">
                    <AvatarImage
                      src={comment.user?.avatar || "/placeholder-user.jpg"}
                    />
                    <AvatarFallback className="text-[10px]">
                      {comment.user?.username?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-xs text-emerald-200">
                      {comment.user?.username || "Member"}
                    </p>
                    <p className="text-xs text-slate-200 mt-0.5">
                      {comment.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
