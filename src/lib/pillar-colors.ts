export interface PillarColor {
  bg: string;
  text: string;
  border: string;
  highlight: string;
  dot: string;
}

const PILLAR_COLORS: Record<number, PillarColor> = {
  1:  { bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-300",    highlight: "bg-blue-50/80 border-l-4 border-l-blue-500",       dot: "bg-blue-500" },
  2:  { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-300", highlight: "bg-emerald-50/80 border-l-4 border-l-emerald-500", dot: "bg-emerald-500" },
  3:  { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-300",   highlight: "bg-amber-50/80 border-l-4 border-l-amber-500",     dot: "bg-amber-500" },
  4:  { bg: "bg-purple-50",  text: "text-purple-700",  border: "border-purple-300",  highlight: "bg-purple-50/80 border-l-4 border-l-purple-500",   dot: "bg-purple-500" },
  5:  { bg: "bg-rose-50",    text: "text-rose-700",    border: "border-rose-300",    highlight: "bg-rose-50/80 border-l-4 border-l-rose-500",       dot: "bg-rose-500" },
  6:  { bg: "bg-cyan-50",    text: "text-cyan-700",    border: "border-cyan-300",    highlight: "bg-cyan-50/80 border-l-4 border-l-cyan-500",       dot: "bg-cyan-500" },
  7:  { bg: "bg-indigo-50",  text: "text-indigo-700",  border: "border-indigo-300",  highlight: "bg-indigo-50/80 border-l-4 border-l-indigo-500",   dot: "bg-indigo-500" },
  8:  { bg: "bg-orange-50",  text: "text-orange-700",  border: "border-orange-300",  highlight: "bg-orange-50/80 border-l-4 border-l-orange-500",   dot: "bg-orange-500" },
  9:  { bg: "bg-teal-50",    text: "text-teal-700",    border: "border-teal-300",    highlight: "bg-teal-50/80 border-l-4 border-l-teal-500",       dot: "bg-teal-500" },
  10: { bg: "bg-pink-50",    text: "text-pink-700",    border: "border-pink-300",    highlight: "bg-pink-50/80 border-l-4 border-l-pink-500",       dot: "bg-pink-500" },
  11: { bg: "bg-lime-50",    text: "text-lime-700",    border: "border-lime-300",    highlight: "bg-lime-50/80 border-l-4 border-l-lime-500",       dot: "bg-lime-500" },
  12: { bg: "bg-slate-50",   text: "text-slate-700",   border: "border-slate-300",   highlight: "bg-slate-50/80 border-l-4 border-l-slate-500",     dot: "bg-slate-500" },
};

const DEFAULT_COLOR: PillarColor = {
  bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-300",
  highlight: "bg-gray-50/80 border-l-4 border-l-gray-500", dot: "bg-gray-500",
};

export function getPillarColor(n: number): PillarColor {
  return PILLAR_COLORS[n] ?? DEFAULT_COLOR;
}
