"use client";

import { useState, FormEvent, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useOnboarding } from "@/components/context/OnboardingContext";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Loader2, MessageSquarePlus, ArrowRight } from "lucide-react";
import { apiUrl } from "@/lib/config";

function OnboardingCommunityContent() {
  const { userId, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { updateStatus } = useOnboarding();

  const [postContent, setPostContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!postContent.trim() || !userId) return;

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("user_id", userId);
    formData.append("content", postContent);

    try {
      await fetch(apiUrl("/api/community/posts"), {
        method: "POST",
        body: formData,
      });
      await updateStatus("community_post", "completed");
      await updateStatus("onboarding_complete", "true");
      router.push(`/home?userId=${userId}`);
    } catch (error) {
      console.error("Failed to create post:", error);
      setIsSubmitting(false);
    }
  };

  const handleSkip = async () => {
    if (!userId) return;
    setIsSubmitting(true);
    await updateStatus("community_post", "completed");
    await updateStatus("onboarding_complete", "true");
    router.push(`/home?userId=${userId}`);
  };

  if (authLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-full items-center justify-center text-center text-white px-4"
    >
      <div className="h-16 w-16 rounded-2xl bg-teal-400/15 border border-teal-400/35 flex items-center justify-center text-teal-300 mb-5">
        <MessageSquarePlus size={32} />
      </div>

      <h1 className="font-serif text-4xl text-white">Introduce yourself</h1>
      <p className="text-slate-300/85 mt-2 max-w-md text-sm sm:text-base">
        Share a quick intention or hello with the community to wrap up your
        setup.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 w-full max-w-md space-y-3">
        <textarea
          value={postContent}
          onChange={(e) => setPostContent(e.target.value)}
          placeholder="e.g., Hey everyone! Looking forward to building calmer daily habits."
          className="sanctuary-input h-32 resize-none"
          rows={4}
        />
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || !postContent.trim()}
          className="w-full"
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <>
              <span>Share &amp; Enter Sanctuary</span>
              <ArrowRight size={16} />
            </>
          )}
        </Button>
      </form>

      <Button
        onClick={handleSkip}
        disabled={isSubmitting}
        variant="ghost"
        className="mt-4 text-slate-400"
      >
        Skip &amp; Go to Sanctuary
      </Button>
    </motion.div>
  );
}

export default function OnboardingCommunityPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <OnboardingCommunityContent />
    </Suspense>
  );
}
