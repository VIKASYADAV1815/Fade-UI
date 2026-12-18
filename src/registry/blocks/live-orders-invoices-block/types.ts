export type InvoiceStatus = "paid" | "processing" | "pending" | "refunded";

export type PaymentRail = "visa" | "mastercard" | "apple_pay" | "wire";

export type MerchantBrandId =
  | "linear"
  | "vercel"
  | "raycast"
  | "supabase"
  | "cursor"
  | "resend"
  | "prisma"
  | "stripe"
  | "anthropic"
  | "figma"
  | "arcadia";

export type OrderNavTab = "orders" | "invoices" | "settlements" | "disputes";

export type OrderSortField = "invoiceId" | "customer" | "status" | "total" | "time";
export type OrderSortDir = "asc" | "desc";

export interface OrderLineItem {
  label: string;
  qty: number;
  amount: number;
}

export interface OrderInvoiceRow {
  id: string;
  invoiceNumber: string;
  brand: MerchantBrandId;
  customer: string;
  email: string;
  brandTag: string;
  status: InvoiceStatus;
  rail: PaymentRail;
  cardLast4: string;
  countryCode: string;
  subtotal: number;
  gatewayFee: number;
  total: number;
  timeAgo: string;
  timestampOrder: number;
  itemsCount: number;
  lineItems: OrderLineItem[];
  paymentNote: string;
}

export interface LiveOrdersInvoicesBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
