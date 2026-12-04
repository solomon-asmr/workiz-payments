import { useQuery } from "@tanstack/react-query";
import { getStats, listPayments, type PaymentFilters } from "../api/payments";
import { queryKeys } from "../api/queryKeys";
import { DEVICE_TIME_ZONE } from "../utils/dates";

/** Stats for a time range (amounts, counts, per-day totals). */
export function useStats(from: number, to: number) {
  return useQuery({
    queryKey: queryKeys.stats(from, to),
    queryFn: () => getStats(from, to, DEVICE_TIME_ZONE),
  });
}

/** A list of payments with optional filters, plus totals. */
export function usePaymentList(filters: PaymentFilters) {
  return useQuery({
    queryKey: queryKeys.paymentList(filters),
    queryFn: () => listPayments(filters),
  });
}
