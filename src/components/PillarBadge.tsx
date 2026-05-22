import { getPillarColor } from "@/lib/pillar-colors";

interface Props {
  pillar: number;
  pillarName: string;
  indicatorCode?: string;
  size?: "sm" | "md";
}

export default function PillarBadge({ pillar, pillarName, indicatorCode, size = "sm" }: Props) {
  const c = getPillarColor(pillar);
  const sz = size === "sm" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium border ${c.bg} ${c.text} ${c.border} ${sz}`}
      title={pillarName}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {indicatorCode ?? `P${pillar}`}
    </span>
  );
}
