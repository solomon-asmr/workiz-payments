import { api } from "./client";
import type { CardBrand } from "../shared/validation";

// Same shape the server stores (server/src/payments/payments.types.ts)
export type PaymentMethod = "card" | "check";
export type PaymentStatus = "succeeded" | "failed";

export type Payment = {
  id: string;
  number: number;
  amountCents: number;
  customerName: string;
  method: PaymentMethod;
  status: PaymentStatus;
  failureReason?: string;
  createdAt: number;
  card?: { brand: CardBrand; last4: string; expiry: string };
  check?: {
    routingNumber: string;
    accountLast4: string;
    checkNumber: string;
    manuallyCorrected: boolean;
  };
};

export type PaymentFilters = {
  from?: number;
  to?: number;
  method?: PaymentMethod;
  status?: PaymentStatus;
  limit?: number;
};

export type PaymentList = {
  items: Payment[];
  totals: {
    count: number;
    succeededCount: number;
    failedCount: number;
    collectedCents: number;
  };
};

export type Stats = {
  collectedCents: number;
  succeededCount: number;
  failedCount: number;
  averageCents: number;
  successRate: number | null;
  byMethod: Record<PaymentMethod, { count: number; amountCents: number }>;
  daily: Record<string, { amountCents: number; count: number }>; // "YYYY-MM-DD" -> totals
};

/** Builds "?a=1&b=2", skipping empty values. */
function toQuery(params: Record<string, string | number | undefined>) {
  const parts = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

export function listPayments(filters: PaymentFilters = {}) {
  return api<PaymentList>(`/payments${toQuery(filters)}`);
}

export function getStats(from: number, to: number, tz: string) {
  return api<Stats>(`/payments/stats${toQuery({ from, to, tz })}`);
}
/** What the app sends to create a payment (full numbers go to the server once, never stored). */
export type CreatePaymentBody =
  | {
      method: "card";
      amountCents: number;
      customerName: string;
      cardNumber: string;
      expiry: string;
      cvv: string;
    }
  | {
      method: "check";
      amountCents: number;
      customerName: string;
      routingNumber: string;
      accountNumber: string;
      checkNumber: string;
      manuallyCorrected: boolean;
    };

export function createPayment(body: CreatePaymentBody, idempotencyKey: string) {
  return api<{ payment: Payment }>("/payments", {
    method: "POST",
    body,
    headers: { "Idempotency-Key": idempotencyKey },
    timeoutMs: 20_000, // payments are slow on purpose (simulated latency)
  });
}
