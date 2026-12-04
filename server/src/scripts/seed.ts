/**
 * Fills Redis with realistic DEMO payments over the last 14 days,
 * so the dashboard and reports have something to show.
 *
 *   npm run seed            -> add demo payments
 *   npm run seed -- --reset -> delete ALL payments first, then add demo payments
 *
 * Uses the same repository as the API, so the data has exactly the same shape.
 */
import crypto from "node:crypto";
import { redis } from "../redis";
import {
  nextPaymentNumber,
  savePayment,
} from "../payments/payments.repository";
import type { Payment } from "../payments/payments.types";

const CUSTOMERS = [
  "Natalie Denny",
  "Matt Clark",
  "Ryleigh Hunter",
  "Michael Braker",
  "Matthew Baker",
  "James Anderson",
  "Jessica Smith",
  "Sarah Johnson",
  "Dana Cohen",
  "Carlos Rivera",
];
const CARDS: NonNullable<Payment["card"]>[] = [
  { brand: "visa", last4: "4242", expiry: "12/28" },
  { brand: "mastercard", last4: "4444", expiry: "08/27" },
  { brand: "amex", last4: "0005", expiry: "03/29" },
  { brand: "discover", last4: "1117", expiry: "11/28" },
];
const ROUTING_NUMBERS = ["011000015", "021000021", "121000358"];

const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];
const randomInt = (min: number, max: number) =>
  Math.floor(min + Math.random() * (max - min + 1));

async function reset() {
  const ids = await redis.zrange("payments:by_time", 0, -1);
  if (ids.length) await redis.del(...ids.map((id) => `payment:${id}`));
  await redis.del("payments:by_time", "payments:seq");
  console.log(`Deleted ${ids.length} payments`);
}

async function seed(count: number) {
  // Create them oldest-first so payment numbers go up with time
  const times = Array.from({ length: count }, () => {
    const daysAgo = randomInt(0, 13);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(randomInt(8, 18), randomInt(0, 59), 0, 0); // working hours
    return Math.min(date.getTime(), Date.now() - 60_000);
  }).sort((a, b) => a - b);

  for (const createdAt of times) {
    const isCard = Math.random() < 0.7;
    const failed = Math.random() < 0.12;
    const payment: Payment = {
      id: crypto.randomUUID(),
      number: await nextPaymentNumber(),
      amountCents: randomInt(45, 1800) * 100 + pick([0, 0, 50, 99]),
      customerName: pick(CUSTOMERS),
      method: isCard ? "card" : "check",
      status: failed ? "failed" : "succeeded",
      ...(failed && { failureReason: "Declined by processor (simulated)" }),
      createdAt,
      ...(isCard
        ? { card: pick(CARDS) }
        : {
            check: {
              routingNumber: pick(ROUTING_NUMBERS),
              accountLast4: String(randomInt(1000, 9999)),
              checkNumber: String(randomInt(1001, 1999)),
              manuallyCorrected: Math.random() < 0.15,
            },
          }),
    };
    await savePayment(payment);
  }
  console.log(`Added ${count} demo payments`);
}

async function main() {
  if (process.argv.includes("--reset")) await reset();
  await seed(45);
  await redis.quit();
}

main().catch(async (error) => {
  console.error(error);
  await redis.quit();
  process.exit(1);
});
