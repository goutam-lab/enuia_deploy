"use client";

import React from "react";
import { motion } from "framer-motion";

const PARTICLES = [
  { angle: 0, dist: 110, color: "#34d399" },
  { angle: 30, dist: 140, color: "#2dd4bf" },
  { angle: 60, dist: 120, color: "#fbbf24" },
  { angle: 90, dist: 150, color: "#34d399" },
  { angle: 120, dist: 115, color: "#5eead4" },
  { angle: 150, dist: 135, color: "#fde68a" },
  { angle: 180, dist: 120, color: "#34d399" },
  { angle: 210, dist: 145, color: "#2dd4bf" },
  { angle: 240, dist: 110, color: "#fbbf24" },
  { angle: 270, dist: 140, color: "#34d399" },
  { angle: 300, dist: 125, color: "#5eead4" },
  { angle: 330, dist: 135, color: "#fbbf24" },
];

export function CelebrationBurst({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
      {PARTICLES.map((p, idx) => {
        const rad = (p.angle * Math.PI) / 180;
        const x = Math.cos(rad) * p.dist;
        const y = Math.sin(rad) * p.dist;
        return (
          <motion.span
            key={idx}
            initial={{ opacity: 1, x: 0, y: 0, scale: 0.4 }}
            animate={{ opacity: 0, x, y, scale: 1.4 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: p.color, boxShadow: `0 0 12px ${p.color}` }}
          />
        );
      })}
    </div>
  );
}
