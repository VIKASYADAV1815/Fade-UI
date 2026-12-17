export type GroundingModelId = "gpt" | "claude" | "gemini";

export type CitationKind = "web" | "youtube";

export interface SourceExcerpt {
  id: string;
  title: string;
  quoteBefore: string;
  matchedPhrase: string;
  quoteAfter: string;
  locationLabel: string;
  confidence: number;
  domain: string;
}

export interface CitationCluster {
  id: string;
  kind: CitationKind;
  count?: number;
  excerpts: SourceExcerpt[];
}

export interface GroundedSentence {
  id: string;
  before: string;
  citation?: CitationCluster;
  after: string;
}

export interface GroundingModelOption {
  id: GroundingModelId;
  label: string;
  tagline: string;
}

export interface AiSourceGroundingProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
}
