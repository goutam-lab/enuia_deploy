import type React from "react";
import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Instrument_Serif,
} from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    template: "%s · Eunoia",
    default: "Eunoia — Mindful Sanctuary AI",
  },
  description:
    "A confidential, emotionally intelligent sanctuary combining RAG-powered AI companionship, cognitive assessment games, mindful habits, and peer community.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={cn(
          jakartaSans.variable,
          jetbrainsMono.variable,
          instrumentSerif.variable,
          "min-h-screen bg-[#070b11] text-slate-100 antialiased"
        )}
      >
        {children}
      </body>
    </html>
  );
}
