import crypto from "node:crypto";
import { simulation } from "../config";
import type { CreatePaymentInput } from "./payments.schema";
import type { Payment, PaymentMethod, PaymentStatus } from "./payments.types";
import { detectCardBrand } from "../shared/validation";
import * as repo from "./payments.repository";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const randomBetween = (min: number, max: number) =>
  min + Math.random() * (max - min);

export type CreateResult =
  | { kind: "created"; payment: Payment }
  | { kind: "replayed"; payment: Payment } // same key seen before: return the original
  | { kind: "in_progress" } // same key is being processed right now
  | { kind: "declined"; payment: Payment } // simulated decline (saved as failed)
  | { kind: "lost_response" }; // simulated network drop AFTER saving

/** Keeps only what is safe to store. The full card number and CVV stop here. */
function toStoredDetails(
  input: CreatePaymentInput,
): Pick<Payment, "card" | "check"> {
  if (input.method === "card") {
    return {
      card: {
        brand: detectCardBrand(input.cardNumber)!,
        last4: input.cardNumber.slice(-4),
        expiry: input.expiry,
      },
    };
  }
  return {
    check: {
      routingNumber: input.routingNumber, // public bank identifier, safe to keep
      accountLast4: input.accountNumber.slice(-4),
      checkNumber: input.checkNumber,
      manuallyCorrected: input.manuallyCorrected,
    },
  };
}

export async function createPayment(
  input: CreatePaymentInput,
  idempotencyKey: string,
): Promise<CreateResult> {
  // 1. Have we seen this key before?
  const existing = await repo.getIdempotencyRecord(idempotencyKey);
  if (existing === "processing") return { kind: "in_progress" };
  if (existing) return { kind: "replayed", payment: existing };

  // 2. Claim the key so a parallel retry can't create a second payment
  if (!(await repo.claimIdempotencyKey(idempotencyKey)))
    return { kind: "in_progress" };

  try {
    // 3. Simulate the payment processor being slow
    await sleep(
      randomBetween(simulation.minLatencyMs, simulation.maxLatencyMs),
    );

    const declined = Math.random() < simulation.failRate;
    const status: PaymentStatus = declined ? "failed" : "succeeded";
    const payment: Payment = {
      id: crypto.randomUUID(),
      number: await repo.nextPaymentNumber(),
      amountCents: input.amountCents,
      customerName: input.customerName,
      method: input.method as PaymentMethod,
      status,
      ...(declined && { failureReason: "Declined by processor (simulated)" }),
      createdAt: Date.now(),
      ...toStoredDetails(input),
    };
    await repo.savePayment(payment);

    if (declined) {
      // Forget the key: the technician is allowed to retry this payment
      await repo.releaseIdempotencyKey(idempotencyKey);
      return { kind: "declined", payment };
    }

    // Remember the result: any retry with this key gets this same payment back
    await repo.completeIdempotencyKey(idempotencyKey, payment);

    // 4. Simulate the response getting lost on the way back to the phone
    if (Math.random() < simulation.lostResponseRate)
      return { kind: "lost_response" };

    return { kind: "created", payment };
  } catch (error) {
    await repo.releaseIdempotencyKey(idempotencyKey);
    throw error;
  }
}

export async function listPayments(filters: {
  from?: number;
  to?: number;
  method?: PaymentMethod;
  status?: PaymentStatus;
  limit: number;
}) {
  const all = await repo.findPaymentsBetween(
    filters.from ?? 0,
    filters.to ?? Date.now(),
  );
  const matching = all.filter(
    (p) =>
      (!filters.method || p.method === filters.method) &&
      (!filters.status || p.status === filters.status),
  );

  const succeeded = matching.filter((p) => p.status === "succeeded");
  const totals = {
    count: matching.length,
    succeededCount: succeeded.length,
    failedCount: matching.length - succeeded.length,
    collectedCents: succeeded.reduce((sum, p) => sum + p.amountCents, 0),
  };

  return { items: matching.slice(0, filters.limit), totals };
}

export async function getStats(from: number, to: number, timeZone: string) {
  const payments = await repo.findPaymentsBetween(from, to);
  const succeeded = payments.filter((p) => p.status === "succeeded");
  const collectedCents = succeeded.reduce((sum, p) => sum + p.amountCents, 0);

  const byMethod = {
    card: { count: 0, amountCents: 0 },
    check: { count: 0, amountCents: 0 },
  };
  for (const p of succeeded) {
    byMethod[p.method].count += 1;
    byMethod[p.method].amountCents += p.amountCents;
  }

  // Group by calendar day in the technician's time zone ("en-CA" formats as YYYY-MM-DD)
  const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone });
  const daily: Record<string, { amountCents: number; count: number }> = {};
  for (const p of succeeded) {
    const day = dayFormat.format(p.createdAt);
    daily[day] ??= { amountCents: 0, count: 0 };
    daily[day].amountCents += p.amountCents;
    daily[day].count += 1;
  }

  return {
    collectedCents,
    succeededCount: succeeded.length,
    failedCount: payments.length - succeeded.length,
    averageCents: succeeded.length
      ? Math.round(collectedCents / succeeded.length)
      : 0,
    successRate: payments.length ? succeeded.length / payments.length : null,
    byMethod,
    daily,
  };
}
