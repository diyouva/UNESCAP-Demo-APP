import { useState, useRef, useEffect } from "react";
import type { ChatMessage } from "@/lib/types";
import { Send, Bot, User, Loader2, MessageSquare } from "lucide-react";

interface Props {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  onCitationClick: (ids: number[]) => void;
  disabled: boolean;
}

export default function ChatPanel({ messages, onSendMessage, isLoading, onCitationClick, disabled }: Props) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || disabled) return;
    onSendMessage(input.trim());
    setInput("");
    if (taRef.current) taRef.current.style.height = "auto";
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex-shrink-0 p-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#009EDB]" />
          <h2 className="text-lg font-bold text-[#00405E]">Regulation Assistant</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">Ask questions about the classified regulation</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-60">
            <Bot className="w-12 h-12 text-slate-300 mb-3" />
            <p className="text-sm text-slate-500">
              {disabled ? "Upload and classify a regulation to start chatting" : "Ask me anything about this regulation and its RDTII classification"}
            </p>
            {!disabled && (
              <div className="mt-4 space-y-2 text-xs text-slate-400">
                <p className="font-medium text-slate-500">Try asking:</p>
                <p>&ldquo;What are the main pillars of this regulation?&rdquo;</p>
                <p>&ldquo;Which paragraphs discuss data protection?&rdquo;</p>
                <p>&ldquo;Summarize the cross-border data transfer provisions&rdquo;</p>
              </div>
            )}
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[#009EDB]/10 flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#009EDB]" />
              </div>
            )}
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
              msg.role === "user"
                ? "bg-[#009EDB] text-white rounded-br-md"
                : "bg-slate-100 text-slate-800 rounded-bl-md"
            }`}>
              <div className="chat-message text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              {msg.citedParagraphs && msg.citedParagraphs.length > 0 && (
                <div className="mt-2 pt-2 border-t border-slate-200/50">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Referenced Paragraphs</p>
                  <div className="flex flex-wrap gap-1">
                    {msg.citedParagraphs.map((id) => (
                      <button
                        key={id}
                        onClick={() => onCitationClick([id])}
                        className="text-xs bg-[#009EDB]/10 text-[#009EDB] hover:bg-[#009EDB]/20 rounded-full px-2.5 py-0.5 font-medium transition-colors cursor-pointer"
                      >
                        #{id}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {msg.role === "user" && (
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[#00405E] flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-2.5">
            <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[#009EDB]/10 flex items-center justify-center">
              <Bot className="w-4 h-4 text-[#009EDB]" />
            </div>
            <div className="bg-slate-100 rounded-2xl rounded-bl-md px-4 py-3">
              <Loader2 className="w-4 h-4 text-[#009EDB] animate-spin" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form onSubmit={submit} className="flex-shrink-0 p-3 border-t border-slate-200">
        <div className="flex gap-2 items-end">
          <textarea
            ref={taRef}
            value={input}
            onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`; }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }}
            placeholder={disabled ? "Classify a regulation first..." : "Ask about this regulation..."}
            disabled={disabled || isLoading}
            rows={1}
            className="flex-1 resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-[#009EDB]/30 focus:border-[#009EDB]
              disabled:bg-slate-50 disabled:text-slate-400 placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading || disabled}
            className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#009EDB] text-white flex items-center justify-center
              hover:bg-[#0087be] disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
