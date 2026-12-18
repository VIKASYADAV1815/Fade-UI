export type LedgerStatus = "active" | "trialing" | "past_due";

export type LedgerPlan = "Enterprise" | "Team" | "Fade Pro";

export type LedgerBrandId =
  | "linear"
  | "raycast"
  | "vercel"
  | "supabase"
  | "cursor"
  | "resend"
  | "prisma";

export type SortField = "name" | "plan" | "status" | "seats" | "mrr";
export type SortDir = "asc" | "desc";

export type OptionalColumnKey = "plan" | "status" | "seats" | "payment" | "mrr";

export interface LedgerRow {
  id: string;
  brand: LedgerBrandId;
  name: string;
  domain: string;
  ownerName: string;
  ownerRole: string;
  plan: LedgerPlan;
  status: LedgerStatus;
  seatsUsed: number;
  seatsTotal: number;
  mrr: number;
  momDeltaPct: number;
  trend: number[];
  cardLast4: string;
  cardBrand: "Visa" | "Mastercard" | "Apple Pay";
  lastInvoiceId: string;
  apiCalls: string;
  nextInvoice: string;
  region: string;
}

export interface PrecisionDataTableProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
