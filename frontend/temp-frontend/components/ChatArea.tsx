"use client";

import { useState, useRef, useEffect, FormEvent, ChangeEvent } from "react";
import { User, Sparkles } from "lucide-react";
import { PlaceholdersAndVanishInput } from "./ui/placeholders-and-vanish-input";
import { apiUrl } from "@/lib/config";

interface Message {
  id: number | string;
  text: string;
  sender: "user" | "ai";
}

interface ChatAreaProps {
  userId: string;
  conversationId: string | null;
  onConversationStarted: (newConversationId: string) => void;
}

const STARTERS = [
  "I feel mentally scattered today—help me slow down.",
  "Give me a 3-minute grounding exercise for anxiety.",
  "Help me reframe an overwhelming task into small steps.",
];

export default function ChatArea({
  userId,
  conversationId,
  onConversationStarted,
}: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const currentConversationId = useRef(conversationId);

  useEffect(() => {
    currentConversationId.current = conversationId;
    if (conversationId) {
      const fetchConversation = async () => {
        setIsLoading(true);
        try {
          const res = await fetch(
            apiUrl(`/api/conversation/${conversationId}`)
          );
          const data = await res.json();
          if (data.messages) {
            const fetchedMessages: Message[] = data.messages.flatMap(
              (msg: {
                _id?: { $oid?: string } | string;
                id?: string;
                user_message: string;
                bot_response: string;
              }) => {
                const rawId =
                  typeof msg._id === "object" && msg._id?.$oid
                    ? msg._id.$oid
                    : msg._id || msg.id || String(Math.random());
                return [
                  {
                    id: `${rawId}-user`,
                    text: msg.user_message,
                    sender: "user" as const,
                  },
                  {
                    id: `${rawId}-ai`,
                    text: msg.bot_response,
                    sender: "ai" as const,
                  },
                ];
              }
            );
            setMessages(fetchedMessages);
          } else {
            setMessages([]);
          }
        } catch (error) {
          console.error("Failed to fetch conversation:", error);
          setMessages([]);
        } finally {
          setIsLoading(false);
        }
      };
      fetchConversation();
    } else {
      setMessages([]);
    }
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const placeholders = [
    "How can I practice mindfulness during a busy day?",
    "What are some techniques to manage social anxiety?",
    "Help me reflect on how I'm feeling right now.",
  ];

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCurrentInput(e.target.value);
  };

  const sendPrompt = async (userMessageText: string) => {
    if (!userMessageText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      text: userMessageText,
      sender: "user",
    };
    setMessages((prev) => [...prev, userMessage]);
    setCurrentInput("");
    setIsLoading(true);

    const aiResponseId = Date.now() + 1;
    setMessages((prev) => [
      ...prev,
      { id: aiResponseId, text: "", sender: "ai" },
    ]);

    try {
      const response = await fetch(apiUrl("/api/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          message: userMessageText,
          conversation_id: currentConversationId.current,
        }),
      });

      if (!response.body) {
        setIsLoading(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (!value) continue;
        const chunk = decoder.decode(value, { stream: true });

        const lines = chunk
          .split("\n\n")
          .filter((line) => line.trim() !== "");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const jsonStr = line.substring(6);
            try {
              const data = JSON.parse(jsonStr);
              if (data.error) {
                throw new Error(data.error);
              }
              if (data.end) {
                if (!currentConversationId.current) {
                  currentConversationId.current = data.conversation_id;
                  onConversationStarted(data.conversation_id);
                }
                setIsLoading(false);
              } else if (data.content) {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === aiResponseId
                      ? { ...msg, text: msg.text + data.content }
                      : msg
                  )
                );
              }
            } catch (e) {
              console.error("Error parsing stream data:", e);
            }
          }
        }
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to fetch chat response:", error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiResponseId
            ? {
                ...msg,
                text: "Sorry, something went wrong connecting to MindfulAI. Please try again.",
              }
            : msg
        )
      );
      setIsLoading(false);
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await sendPrompt(currentInput);
  };

  return (
    <main className="flex-1 flex flex-col sanctuary-card h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
        {messages.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
            <div className="h-14 w-14 rounded-2xl bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300 mb-5">
              <Sparkles size={26} />
            </div>
            <h1 className="font-serif text-4xl text-white">
              What&rsquo;s weighing on your mind?
            </h1>
            <p className="text-sm text-slate-400 mt-2 max-w-md">
              MindfulAI adapts to your personality profile and remembers past
              sessions to offer grounded, gentle support.
            </p>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl w-full">
              {STARTERS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => sendPrompt(starter)}
                  className="text-left rounded-2xl bg-white/[0.04] hover:bg-emerald-400/10 border border-white/[0.08] hover:border-emerald-400/35 p-3.5 text-xs text-slate-200 leading-relaxed transition-all"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isUser = msg.sender === "user";
            const isStreamingLast =
              isLoading && !isUser && idx === messages.length - 1;
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 max-w-3xl mx-auto ${
                  isUser ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center border ${
                    isUser
                      ? "bg-white/10 border-white/20 text-slate-200"
                      : "bg-emerald-400/20 border-emerald-400/40 text-emerald-300"
                  }`}
                >
                  {isUser ? <User size={15} /> : <Sparkles size={15} />}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? "bg-emerald-400/15 border border-emerald-400/30 text-slate-100"
                      : "bg-white/[0.05] border border-white/[0.09] text-slate-100"
                  }`}
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                    {isUser ? "You" : "MindfulAI"}
                  </p>
                  <p className="whitespace-pre-wrap">
                    {msg.text}
                    {isStreamingLast && (
                      <span className="inline-block w-2 h-4 ml-1 bg-emerald-300 animate-pulse align-middle" />
                    )}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="w-full p-4 md:px-6 md:pb-5 pt-3 max-w-3xl mx-auto border-t border-white/[0.08] flex-shrink-0">
        <PlaceholdersAndVanishInput
          placeholders={placeholders}
          onChange={handleChange}
          onSubmit={onSubmit}
          value={currentInput}
        />
        <p className="text-[11px] text-center text-slate-400 mt-2">
          MindfulAI supports reflection and is not a substitute for clinical
          care.
        </p>
      </div>
    </main>
  );
}
