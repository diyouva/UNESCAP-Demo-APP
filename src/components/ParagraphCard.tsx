import type { ClassifiedParagraph } from "@/lib/types";
import PillarBadge from "./PillarBadge";

interface Props {
  paragraph: ClassifiedParagraph;
  fullText: string;
  isCited: boolean;
  onRef: (el: HTMLDivElement | null) => void;
}

export default function ParagraphCard({ paragraph, fullText, isCited, onRef }: Props) {
  const hasPillars = paragraph.pillars && paragraph.pillars.length > 0;

  return (
    <div
      ref={onRef}
      id={`para-${paragraph.id}`}
      className={`rounded-lg border p-4 transition-all duration-300 ${
        isCited
          ? "cite-highlight border-[#009EDB] bg-[#009EDB]/5"
          : hasPillars
          ? "border-slate-200 bg-white hover:shadow-sm"
          : "border-slate-100 bg-slate-50/50"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="text-xs font-bold text-[#00405E] bg-slate-100 rounded px-2 py-0.5">
          #{paragraph.id}
        </span>
        {hasPillars && (
          <div className="flex flex-wrap gap-1 justify-end">
            {paragraph.pillars!.map((p) => (
              <PillarBadge key={p.pillar} pillar={p.pillar} pillarName={p.pillar_name} />
            ))}
          </div>
        )}
      </div>

      {/* Text */}
      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{fullText}</p>

      {/* Indicators + evidence */}
      {hasPillars && (
        <div className="mt-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap gap-1">
            {paragraph.pillars!.flatMap((p) =>
              p.indicators.map((ind) => (
                <PillarBadge
                  key={ind.code}
                  pillar={p.pillar}
                  pillarName={ind.name}
                  indicatorCode={ind.code}
                />
              ))
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {paragraph.pillars!.flatMap((p) =>
              p.indicators.flatMap((ind) =>
                ind.evidence.map((kw) => (
                  <span key={`${ind.code}-${kw}`} className="text-[10px] bg-slate-100 text-slate-500 rounded px-1.5 py-0.5">
                    {kw}
                  </span>
                ))
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
