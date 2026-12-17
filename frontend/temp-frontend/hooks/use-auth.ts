"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { apiUrl } from "@/lib/config";

export function useAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkOnboardingStatus = useCallback(
    async (currentUserId: string) => {
      try {
        const res = await fetch(
          apiUrl(`/api/onboarding/status/${currentUserId}`)
        );
        if (res.ok) {
          const status = await res.json();

          if (status.onboarding_complete === "true") {
            if (pathname.startsWith("/onboarding")) {
              router.push(`/home?userId=${currentUserId}`);
            }
            return;
          }

          if (status.personality_test !== "completed") {
            router.push(`/onboarding/personality-test?userId=${currentUserId}`);
          } else if (status.chatbot_interaction !== "completed") {
            router.push(`/onboarding/chatbot?userId=${currentUserId}`);
          } else if (status.game !== "completed") {
            router.push(`/onboarding/game?userId=${currentUserId}`);
          } else if (status.task_creation !== "completed") {
            router.push(`/onboarding/tasks?userId=${currentUserId}`);
          } else if (status.community_post !== "completed") {
            router.push(`/onboarding/community?userId=${currentUserId}`);
          } else {
            await fetch(apiUrl("/api/onboarding/update"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                user_id: currentUserId,
                step: "onboarding_complete",
                status: "true",
              }),
            });
            router.push(`/home?userId=${currentUserId}`);
          }
        } else if (res.status === 404) {
          sessionStorage.removeItem("userId");
          router.push("/login");
        } else {
          router.push(`/onboarding/personality-test?userId=${currentUserId}`);
        }
      } catch (error) {
        console.error("Failed to check onboarding status:", error);
      }
    },
    [router, pathname]
  );

  useEffect(() => {
    const userIdFromParams = searchParams.get("userId");
    const userIdFromSession = sessionStorage.getItem("userId");
    const currentUserId = userIdFromParams || userIdFromSession;

    if (currentUserId) {
      if (!userIdFromSession || userIdFromParams) {
        sessionStorage.setItem("userId", currentUserId);
      }
      setUserId(currentUserId);
      if (
        pathname !== "/login" &&
        pathname !== "/signup" &&
        !pathname.startsWith("/onboarding") &&
        !pathname.startsWith("/game")
      ) {
        checkOnboardingStatus(currentUserId);
      }
    } else if (
      !pathname.startsWith("/login") &&
      !pathname.startsWith("/signup") &&
      pathname !== "/" &&
      pathname !== "/personality-test"
    ) {
      router.push("/login");
    }
    setIsLoading(false);
  }, [router, searchParams, pathname, checkOnboardingStatus]);

  return { userId, isLoading };
}
