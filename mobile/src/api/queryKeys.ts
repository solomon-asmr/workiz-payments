import type { PaymentFilters } from "./payments";

// Every cached server response has a "key" (like a label on a box).
// All payment keys start with "payments", so after a new payment we can
// refresh everything with one call: invalidateQueries({ queryKey: queryKeys.payments })
export const queryKeys = {
  payments: ["payments"] as const,
  paymentList: (filters: PaymentFilters) =>
    ["payments", "list", filters] as const,
  stats: (from: number, to: number) => ["payments", "stats", from, to] as const,
};
