import { useRef, useEffect, useCallback } from "react";
import type { ClassificationResult, RawParagraph } from "@/lib/types";
import ParagraphCard from "./ParagraphCard";
import PillarSummary from "./PillarSummary";
import { FileText } from "lucide-react";

interface Props {
  title: string;
  raw: RawParagraph[];
  classification: ClassificationResult;
  citedParagraphs: number[];
}

export default function DocumentViewer({ title, raw, classification, citedParagraphs }: Props) {
  const paraRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    if (citedParagraphs.length > 0) {
      const el = paraRefs.current[citedParagraphs[0]];
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [citedParagraphs]);

  const setRef = useCallback(
    (id: number) => (el: HTMLDivElement | null) => { paraRefs.current[id] = el; },
    []
  );

  const textMap: Record<number, string> = {};
  for (const p of raw) textMap[p.id] = p.text;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-shrink-0 p-4 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-5 h-5 text-[#009EDB]" />
          <h2 className="text-lg font-bold text-[#00405E]">{title}</h2>
        </div>
        <PillarSummary classification={classification} />
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
        {classification.paragraphs.map((para) => (
          <ParagraphCard
            key={para.id}
            paragraph={para}
            fullText={textMap[para.id] ?? para.citation}
            isCited={citedParagraphs.includes(para.id)}
            onRef={setRef(para.id)}
          />
        ))}
      </div>
    </div>
  );
}
