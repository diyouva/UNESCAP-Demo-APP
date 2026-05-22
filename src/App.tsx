import { useState, useCallback } from "react";
import type {
  Regulation,
  ClassificationResult,
  ChatMessage,
  RawParagraph,
} from "@/lib/types";
import { classifyRegulation } from "@/lib/mcp-client";
import FileUpload from "@/components/FileUpload";
import DocumentViewer from "@/components/DocumentViewer";
import ChatPanel from "@/components/ChatPanel";
import { Globe, ArrowLeft, Zap } from "lucide-react";

export default function App() {
  const [regulation, setRegulation] = useState<Regulation | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [pendingData, setPendingData] = useState<{ title: string; paragraphs: RawParagraph[] } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [citedParagraphs, setCitedParagraphs] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileLoaded = useCallback((data: { title: string; paragraphs: unknown[] }) => {
    setPendingData({ title: data.title, paragraphs: data.paragraphs as RawParagraph[] });
    setError(null);
  }, []);

  // Classify via MCP (direct from browser — CORS enabled on server)
  const handleClassify = useCallback(async () => {
    if (!pendingData) return;
    setIsClassifying(true);
    setError(null);
    try {
      const result = await classifyRegulation(
        JSON.stringify(pendingData.paragraphs),
        pendingData.title
      );
      const classification = result as ClassificationResult;
      setRegulation({
        id: Date.now().toString(),
        title: pendingData.title,
        raw: pendingData.paragraphs,
        classification,
      });
      setMessages([]);
      setCitedParagraphs([]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Classification failed");
    } finally {
      setIsClassifying(false);
    }
  }, [pendingData]);

  // Build context for chat
  const buildChatContext = useCallback(() => {
    if (!regulation?.classification) return { summary: "", paragraphs: "" };
    const c = regulation.classification;
    const summary = c.regulation_pillars
      .map((p) => `Pillar ${p.pillar} (${p.pillar_name}): ${p.paragraph_count} paragraphs, indicators: ${p.indicators.join(", ")}`)
      .join("\n");
    const paraCtx = c.paragraphs
      .map((p) => {
        const text = regulation.raw.find((r) => r.id === p.id)?.text ?? p.citation;
        const pillars = p.pillars
          ? p.pillars.map((pl) => `P${pl.pillar}(${pl.indicators.map((i) => i.code).join(",")})`).join(" ")
          : "unclassified";
        return `[#${p.id}] [${pillars}] ${text.length > 300 ? text.slice(0, 300) + "..." : text}`;
      })
      .join("\n\n");
    return { summary, paragraphs: paraCtx };
  }, [regulation]);

  // Send chat message via proxy → Express backend
  const handleSendMessage = useCallback(async (message: string) => {
    if (!regulation?.classification) return;
    const userMsg: ChatMessage = { role: "user", content: message };
    setMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);
    try {
      const { summary, paragraphs } = buildChatContext();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          regulation_title: regulation.title,
          classification_summary: summary,
          paragraphs,
          history: messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? "Chat failed");
      const assistantMsg: ChatMessage = {
        role: "assistant",
        content: data.response,
        citedParagraphs: data.cited_paragraphs,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      if (data.cited_paragraphs?.length > 0) setCitedParagraphs(data.cited_paragraphs);
    } catch (err: unknown) {
      setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${err instanceof Error ? err.message : "Unknown"}` }]);
    } finally {
      setIsChatLoading(false);
    }
  }, [regulation, messages, buildChatContext]);

  const handleCitationClick = useCallback((ids: number[]) => setCitedParagraphs(ids), []);

  const handleBack = () => {
    setRegulation(null);
    setPendingData(null);
    setMessages([]);
    setCitedParagraphs([]);
    setError(null);
  };

  // ── MAIN VIEW ──
  if (regulation?.classification) {
    return (
      <div className="h-screen flex flex-col">
        <header className="flex-shrink-0 h-12 bg-[#00405E] flex items-center px-4 gap-3">
          <button onClick={handleBack} className="text-white/70 hover:text-white transition-colors cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Globe className="w-5 h-5 text-[#009EDB]" />
          <span className="text-sm font-semibold text-white">RDTII Regulatory Classifier</span>
          <span className="text-xs text-white/50 ml-2">UNESCAP Digital Trade</span>
        </header>
        <div className="flex-1 flex overflow-hidden">
          <div className="w-[60%] border-r border-slate-200 overflow-hidden">
            <DocumentViewer
              title={regulation.title}
              raw={regulation.raw}
              classification={regulation.classification}
              citedParagraphs={citedParagraphs}
            />
          </div>
          <div className="w-[40%] overflow-hidden">
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isChatLoading}
              onCitationClick={handleCitationClick}
              disabled={false}
            />
          </div>
        </div>
      </div>
    );
  }

  // ── LANDING ──
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-[#00405E] py-4">
        <div className="max-w-4xl mx-auto px-6 flex items-center gap-3">
          <Globe className="w-8 h-8 text-[#009EDB]" />
          <div>
            <h1 className="text-xl font-bold text-white !m-0">RDTII Regulatory Classifier</h1>
            <p className="text-xs text-white/60">UNESCAP Regional Digital Trade Integration Index 2.1</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-[#00405E] !m-0">Classify Government Regulations</h2>
            <p className="text-slate-600">
              Upload a regulation JSON file to classify its paragraphs against the RDTII 2.1 framework, then explore it with an AI assistant.
            </p>
          </div>

          <FileUpload onFileLoaded={handleFileLoaded} isClassifying={isClassifying} />

          {pendingData && !isClassifying && (
            <div className="flex flex-col items-center gap-2">
              <p className="text-sm text-slate-600">
                <strong>{pendingData.paragraphs.length}</strong> paragraphs loaded from <strong>{pendingData.title}</strong>
              </p>
              <button
                onClick={handleClassify}
                className="flex items-center gap-2 bg-[#009EDB] hover:bg-[#0087be] text-white font-semibold px-8 py-3 rounded-xl transition-colors shadow-md hover:shadow-lg cursor-pointer"
              >
                <Zap className="w-5 h-5" />
                Classify with RDTII 2.1
              </button>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
              <strong>Error:</strong> {error}
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 mt-8">
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-2xl font-bold text-[#009EDB]">12</p>
              <p className="text-xs text-slate-500 mt-1">RDTII Pillars</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-2xl font-bold text-[#009EDB]">56</p>
              <p className="text-xs text-slate-500 mt-1">Sub-indicators</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-2xl font-bold text-[#009EDB]">AI</p>
              <p className="text-xs text-slate-500 mt-1">Chat Assistant</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-slate-400">
        UNESCAP RDTII 2.1 Regulatory Classification Tool — Hackathon Demo
      </footer>
    </div>
  );
}
