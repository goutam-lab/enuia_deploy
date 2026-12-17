"use client";

import React, { useState, useEffect, FormEvent, Suspense, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoggedInNavbar } from "@/components/LoggedInNavbar";
import CommunityPost from "@/components/CommunityPost";
import UserProfile from "@/components/UserProfile";
import ProfileTaskPanel from "@/components/ProfileTaskPanel";
import { AmbientCanvas } from "@/components/AmbientCanvas";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, Paperclip, SendHorizonal, Users, X } from "lucide-react";
import io from "socket.io-client";
import Link from "next/link";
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

function CommunityPageComponent() {
  const { userId, isLoading: authLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isPanelOpen, setPanelOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const socket = io(API_BASE_URL, {
      transports: ["websocket", "polling"],
    });

    socket.on("new_post", (newPost: Post) => {
      setPosts((prev) =>
        prev.some((p) => p._id === newPost._id) ? prev : [newPost, ...prev]
      );
    });

    socket.on(
      "post_update",
      (updatedPost: { post_id: string; likes: string[] }) => {
        setPosts((prev) =>
          prev.map((p) =>
            p._id === updatedPost.post_id
              ? { ...p, likes: updatedPost.likes }
              : p
          )
        );
      }
    );

    socket.on(
      "comment_update",
      ({ post_id, comment }: { post_id: string; comment: Comment }) => {
        setPosts((prev) =>
          prev.map((p) =>
            p._id === post_id
              ? { ...p, comments: [...(p.comments || []), comment] }
              : p
          )
        );
      }
    );

    socket.on("post_deleted", ({ post_id }: { post_id: string }) => {
      setPosts((prev) => prev.filter((p) => p._id !== post_id));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(apiUrl("/api/community/posts"));
        if (!response.ok) throw new Error("Failed to fetch community feed");
        const data = await response.json();
        setPosts(data.posts || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load community"
        );
      } finally {
        setIsLoading(false);
      }
    };
    if (userId) fetchPosts();
  }, [userId]);

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    if ((!newPostContent.trim() && !selectedFile) || !userId) return;

    setIsPosting(true);
    const formData = new FormData();
    formData.append("user_id", userId);
    formData.append("content", newPostContent || "Shared an image");
    if (selectedFile) {
      formData.append("media", selectedFile);
    }

    try {
      const response = await fetch(apiUrl("/api/community/posts"), {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to publish post");
      setNewPostContent("");
      setSelectedFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish post");
    } finally {
      setIsPosting(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!userId) return;
    try {
      await fetch(apiUrl(`/api/community/posts/${postId}`), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId }),
      });
    } catch (err) {
      console.error("Failed to delete post:", err);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070b11]">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden text-slate-100">
      <AmbientCanvas />
      <LoggedInNavbar onProfileClick={() => setPanelOpen(true)} />

      <main className="relative z-10 mx-auto max-w-3xl pt-24 pb-14 px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
              Live Peer Sanctuary
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-white mt-1">
              Community Circle
            </h1>
          </div>

          <Link
            href={`/friends?userId=${userId || ""}`}
            className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 px-4 py-2 text-xs font-medium text-white transition-colors self-start sm:self-auto"
          >
            <Users size={15} className="text-emerald-300" />
            <span>Find Friends</span>
          </Link>
        </div>

        {/* Composer */}
        <form
          onSubmit={handleCreatePost}
          className="sanctuary-card p-5 space-y-3"
        >
          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="Share a reflection, small win, or encouraging thought..."
            className="sanctuary-input min-h-[84px] resize-none"
            rows={3}
          />

          {selectedFile && (
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 border border-emerald-400/30 px-3 py-1 text-xs text-emerald-200">
              <span className="truncate max-w-[200px]">{selectedFile.name}</span>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="hover:text-white"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-3.5 py-1.5 text-xs text-slate-300 transition-colors"
              >
                <Paperclip size={14} />
                <span>Attach Image</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={isPosting || (!newPostContent.trim() && !selectedFile)}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#051014] font-semibold px-5 py-2 text-xs transition-colors disabled:opacity-50"
            >
              {isPosting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <SendHorizonal size={15} />
              )}
              <span>{isPosting ? "Sharing..." : "Share"}</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="rounded-2xl bg-red-500/10 border border-red-400/30 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Feed */}
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          </div>
        ) : posts.length === 0 ? (
          <div className="sanctuary-card p-10 text-center text-sm text-slate-400">
            No reflections yet. Be the first to share something kind.
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {posts.map((post) => (
                <CommunityPost
                  key={post._id}
                  post={post}
                  currentUserId={userId || ""}
                  onProfileClick={(u) => setSelectedUser(u)}
                  onDelete={handleDeletePost}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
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
}

export default function CommunityPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#070b11] text-white">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <CommunityPageComponent />
    </Suspense>
  );
}
