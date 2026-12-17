export type SourceBrandId =
  | "youtube"
  | "wikipedia"
  | "github"
  | "reddit"
  | "chromium"
  | "mdn";

export type HighlightTone = "blue" | "emerald" | "amber" | "rose" | "violet";

export interface ResearchSource {
  id: string;
  index: number;
  brand: SourceBrandId;
  name: string;
  domain: string;
  title: string;
  snippet: string;
}

export interface BriefToken {
  text: string;
  highlight?: HighlightTone;
}

export interface BriefSegment {
  tokens: BriefToken[];
  citationIndex?: number;
}

export interface ResearchFollowUp {
  label: string;
  answer: BriefToken[];
}

export interface ResearchTopic {
  id: string;
  shortLabel: string;
  query: string;
  durationSec: number;
  totalSources: number;
  scanStages: string[];
  sources: ResearchSource[];
  briefSegments: BriefSegment[];
  stats: { label: string; value: string; tone: HighlightTone }[];
  followUps: ResearchFollowUp[];
}

export interface AiDeepResearchProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
}
