"use client";

import { useRef, useState, type FormEvent } from "react";
import { Bot, Loader2, MessageCircleHeart, Send, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { ApiResponse } from "@/types";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const QUICK_PROMPTS = [
  "Who is eligible to donate blood?",
  "How should I prepare before donating?",
  "What aftercare should I follow?",
];

export function BloodChatbot() {
  const idCounterRef = useRef(0);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm the BloodLink AI Assistant. Ask me anything about blood donation eligibility, preparation, aftercare, or blood type compatibility.",
    },
  ]);

  async function sendQuestion(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    const nextId = () => `msg-${++idCounterRef.current}`;

    const userMsg: ChatMessage = {
      id: nextId(),
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<
        ApiResponse<{ reply: string; source: string }>
      >("/api/chatbot", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ message: trimmed }),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "assistant",
          text: res.data.reply,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "assistant",
          text: "I couldn't reach the assistant server right now. Please try again in a moment, or consult a healthcare professional for urgent medical advice.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendQuestion(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="flex h-[480px] max-h-[80dvh] w-[340px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-rose-200 bg-[#fff1f2] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <Bot className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-zinc-800">
                  BloodLink AI Helper
                </p>
                <p className="text-[11px] text-zinc-500">
                  Blood donation Q&A guide
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-zinc-500 hover:bg-rose-100/70"
              aria-label="Close AI chatbot"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs leading-relaxed">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-xl px-3.5 py-2.5 ${
                    msg.role === "user"
                      ? "bg-rose-600 text-white"
                      : "border border-slate-200 bg-slate-50 text-zinc-700"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Loader2 className="size-3.5 animate-spin text-rose-600" />
                Thinking...
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-zinc-100 px-3 py-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => void sendQuestion(prompt)}
                className="shrink-0 rounded-full border border-rose-200 bg-[#fff1f2] px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-zinc-200 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about blood donation..."
              className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-xs text-zinc-800 outline-none focus:border-rose-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex size-8 items-center justify-center rounded-md bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="size-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-600 px-4 py-3 text-sm font-medium text-white transition-transform hover:scale-105 hover:bg-rose-500"
          aria-label="Open BloodLink AI Assistant"
        >
          <MessageCircleHeart className="size-5" />
          <span className="hidden sm:inline">Ask Blood AI</span>
        </button>
      )}
    </div>
  );
}
