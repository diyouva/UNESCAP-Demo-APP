// ── Regulation input (from scraper) ──
export interface RawParagraph {
  id: number;
  text: string;
  tags?: string[];
}

// ── Classification output (from MCP tool) ──
export interface ClassifiedIndicator {
  code: string;
  name: string;
  evidence: string[];
}

export interface ClassifiedPillar {
  pillar: number;
  pillar_name: string;
  indicators: ClassifiedIndicator[];
}

export interface ClassifiedParagraph {
  id: number;
  citation: string;
  pillars: ClassifiedPillar[] | null;
}

export interface RegulationPillarSummary {
  pillar: number;
  pillar_name: string;
  indicators: string[];
  paragraph_count: number;
}

export interface ClassificationResult {
  regulation_title: string;
  regulation_pillars: RegulationPillarSummary[];
  total_paragraphs: number;
  classified: number;
  unmatched: number;
  paragraphs: ClassifiedParagraph[];
}

// ── Regulation stored in app state ──
export interface Regulation {
  id: string;
  title: string;
  raw: RawParagraph[];
  classification: ClassificationResult | null;
}

// ── Chat ──
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  citedParagraphs?: number[];
}
