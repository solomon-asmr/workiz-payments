import { redis } from "../redis";
import type { Payment } from "./payments.types";

// Redis keys, all in one place
const keys = {
  payment: (id: string) => `payment:${id}`,
  byTime: "payments:by_time", // sorted set: score = createdAt, member = payment id
  sequence: "payments:seq", // counter for human-friendly numbers
  idempotency: (key: string) => `idem:${key}`,
};

export async function nextPaymentNumber(): Promise<number> {
  return redis.incr(keys.sequence);
}

export async function savePayment(payment: Payment): Promise<void> {
  // MULTI = both writes happen together, or neither does
  await redis
    .multi()
    .set(keys.payment(payment.id), JSON.stringify(payment))
    .zadd(keys.byTime, payment.createdAt, payment.id)
    .exec();
}

/** Payments between two times, newest first. */
export async function findPaymentsBetween(
  from: number,
  to: number,
): Promise<Payment[]> {
  const ids = await redis.zrevrangebyscore(keys.byTime, to, from);
  if (ids.length === 0) return [];
  const rows = await redis.mget(ids.map(keys.payment));
  return rows
    .filter((row): row is string => row !== null)
    .map((row) => JSON.parse(row) as Payment);
}

/* -------- Idempotency (duplicate protection) -------- */

const PROCESSING = "processing";

/** Returns the saved result for this key: a payment, "processing", or null if new. */
export async function getIdempotencyRecord(
  key: string,
): Promise<Payment | "processing" | null> {
  const value = await redis.get(keys.idempotency(key));
  if (value === null) return null;
  if (value === PROCESSING) return PROCESSING;
  return JSON.parse(value) as Payment;
}

/** Claims the key. Returns false if another request already claimed it. */
export async function claimIdempotencyKey(key: string): Promise<boolean> {
  // NX = only set if it doesn't exist yet. EX 60 = auto-release after 60s if we crash.
  const result = await redis.set(
    keys.idempotency(key),
    PROCESSING,
    "EX",
    60,
    "NX",
  );
  return result === "OK";
}

export async function completeIdempotencyKey(
  key: string,
  payment: Payment,
): Promise<void> {
  // Remember the successful result for 24 hours
  await redis.set(
    keys.idempotency(key),
    JSON.stringify(payment),
    "EX",
    60 * 60 * 24,
  );
}

export async function releaseIdempotencyKey(key: string): Promise<void> {
  await redis.del(keys.idempotency(key));
}
