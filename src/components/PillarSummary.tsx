import type { ClassificationResult } from "@/lib/types";
import { getPillarColor } from "@/lib/pillar-colors";
import { BarChart3, FileText, CheckCircle, XCircle } from "lucide-react";

interface Props {
  classification: ClassificationResult;
}

export default function PillarSummary({ classification }: Props) {
  const maxCount = Math.max(
    ...classification.regulation_pillars.map((p) => p.paragraph_count),
    1
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
      <div className="flex items-center gap-6 text-sm flex-wrap">
        <div className="flex items-center gap-1.5 text-slate-600">
          <FileText className="w-4 h-4" />
          <span><strong className="text-slate-900">{classification.total_paragraphs}</strong> paragraphs</span>
        </div>
        <div className="flex items-center gap-1.5 text-emerald-600">
          <CheckCircle className="w-4 h-4" />
          <span><strong>{classification.classified}</strong> classified</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <XCircle className="w-4 h-4" />
          <span><strong>{classification.unmatched}</strong> unmatched</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#009EDB]">
          <BarChart3 className="w-4 h-4" />
          <span><strong>{classification.regulation_pillars.length}</strong> pillars detected</span>
        </div>
      </div>

      <div className="space-y-1.5">
        {classification.regulation_pillars.map((p) => {
          const color = getPillarColor(p.pillar);
          const widthPct = (p.paragraph_count / maxCount) * 100;
          return (
            <div key={p.pillar} className="flex items-center gap-2">
              <span className={`text-[11px] font-bold w-8 text-right ${color.text}`}>P{p.pillar}</span>
              <div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden relative">
                <div
                  className={`h-full rounded-full ${color.dot} transition-all duration-500`}
                  style={{ width: `${Math.max(widthPct, 4)}%`, opacity: 0.7 }}
                />
                <span className="absolute inset-0 flex items-center px-2 text-[10px] font-medium text-slate-700">
                  {p.pillar_name}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 w-6 text-right">{p.paragraph_count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
