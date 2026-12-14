export type PlanId = "pro" | "studio";

export type BillingCycle = "monthly" | "annual";

export type ApiKeyScope = "Read + Write" | "Read-only" | "MCP";

export type InvoiceStatus = "paid" | "pending";

export type InvoiceFilter = "all" | InvoiceStatus;

export interface ApiKeyItem {
  id: string;
  name: string;
  prefix: string;
  secretTail: string;
  fullToken: string;
  scope: ApiKeyScope;
  lastUsed: string;
  requests24h: string;
}

export interface InvoiceLineItem {
  label: string;
  amount: number;
}

export interface InvoiceItem {
  id: string;
  code: string;
  period: string;
  issuedAt: string;
  status: InvoiceStatus;
  amount: number;
  cardLast4: string;
  lines: InvoiceLineItem[];
}

export interface UsageMeterItem {
  id: string;
  label: string;
  usedLabel: string;
  limitLabel: string;
  pct: number;
  warnThreshold?: number;
}

export interface BillingConsoleBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}
