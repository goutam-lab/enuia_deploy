"use client";

import React, { useEffect, useRef } from "react";
import { assetUrl } from "@/lib/config";

interface AmbientCanvasProps {
  videoSrc?: string;
  intensity?: "soft" | "vivid";
}

export function AmbientCanvas({
  videoSrc = "/5692315-hd_1920_1080_30fps.mp4",
  intensity = "soft",
}: AmbientCanvasProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const resolvedVideoSrc = videoSrc ? assetUrl(videoSrc) : "";

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.play().catch(() => {});
  }, [resolvedVideoSrc]);

  const videoOpacity = intensity === "vivid" ? "opacity-35" : "opacity-20";

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#070b11]">
      {resolvedVideoSrc && (
        <video
          ref={videoRef}
          className={`absolute min-w-full min-h-full w-auto h-auto top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 object-cover saturate-75 contrast-110 ${videoOpacity}`}
          muted
          loop
          playsInline
          autoPlay
        >
          <source src={resolvedVideoSrc} type="video/mp4" />
        </video>
      )}

      {/* Deep nocturnal vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#070b11]/85 via-[#070b11]/65 to-[#06090e]/95" />

      {/* Bioluminescent aurora orbs */}
      <div className="animate-aurora absolute -top-32 -left-24 h-[34rem] w-[34rem] rounded-full bg-emerald-500/18 blur-[130px]" />
      <div
        className="animate-aurora absolute top-1/3 -right-28 h-[30rem] w-[30rem] rounded-full bg-teal-400/14 blur-[140px]"
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="animate-aurora absolute -bottom-36 left-1/3 h-[28rem] w-[28rem] rounded-full bg-amber-400/10 blur-[140px]"
        style={{ animationDelay: "-12s" }}
      />

      {/* Subtle architectural dot grid */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(226, 232, 240, 0.7) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
    </div>
  );
}
