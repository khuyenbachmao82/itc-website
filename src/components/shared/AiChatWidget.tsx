"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Sparkles, User } from "lucide-react";
import { Lang } from "@/lib/dictionaries";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export default function AiChatWidget({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text:
        lang === "vi"
          ? "Xin chào! Tôi là Trợ lý AI của Cảng Container Quốc tế SP-ITC. Quý khách cần hỏi thông tin gì về dịch vụ, mã cảng, thông báo bảo trì hay thủ tục?"
          : "Hello! I am the AI Assistant of SP-ITC International Container Terminal. How may I help you with our services, port code, or notices?",
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: query }]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          lang,
          history: messages.slice(-8),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            data.reply ||
            data.error ||
            (lang === "vi" ? "Không có phản hồi." : "No response."),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            lang === "vi"
              ? "Lỗi kết nối máy chủ. Vui lòng thử lại sau."
              : "Connection error. Please try again later.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions =
    lang === "vi"
      ? ["Mã cảng SP-ITC là gì?", "Thông báo bảo trì mới nhất", "Dịch vụ cảng & sà lan"]
      : ["What is SP-ITC port code?", "Latest maintenance notice", "Port & barge services"];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Floating Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="group flex items-center gap-2.5 bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-3.5 rounded-full shadow-2xl shadow-cyan-950/40 transition-all cursor-pointer"
          aria-label="Mở trợ lý AI"
        >
          <Bot className="w-6 h-6" />
          <span className="text-xs font-bold pr-1 hidden sm:inline">
            {lang === "vi" ? "Hỏi đáp AI SP-ITC" : "SP-ITC AI Support"}
          </span>
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div className="w-[340px] sm:w-[390px] h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-cyan-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-xs font-black tracking-wide">
                  {lang === "vi" ? "TRỢ LÝ AI SP-ITC" : "SP-ITC AI ASSISTANT"}
                </div>
                <div className="text-[10px] text-emerald-400 font-medium">
                  ● {lang === "vi" ? "Sẵn sàng hỗ trợ 24/7" : "Online 24/7"}
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "assistant" && (
                  <div className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-cyan-600 text-white rounded-br-sm"
                      : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm"
                  }`}
                >
                  {m.text}
                </div>
                {m.role === "user" && (
                  <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 items-center text-xs text-slate-400 pl-8">
                <span>{lang === "vi" ? "AI đang trả lời..." : "AI is typing..."}</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Suggestions */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            {quickQuestions.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-cyan-50 hover:text-cyan-700 text-[11px] font-medium text-slate-600 transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === "vi" ? "Nhập câu hỏi của bạn..." : "Type your question..."
              }
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
