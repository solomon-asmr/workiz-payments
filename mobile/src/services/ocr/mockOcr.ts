import type { CardScanResult, CheckScanResult, OcrService } from "./types";

/**
 * MOCK OCR: the camera and photo are real, but the "reading" is simulated.
 * It returns realistic test data after a short delay, like a real OCR engine would.
 *
 * To make the correction flow visible, a check scan sometimes "misreads"
 * one digit of the routing number, just like real OCR on a crumpled check.
 */

const TEST_CARDS: CardScanResult[] = [
  { cardNumber: "4242424242424242", expiry: "12/28" }, // Visa
  { cardNumber: "5555555555554444", expiry: "08/27" }, // Mastercard
  { cardNumber: "378282246310005", expiry: "03/29" }, // Amex
  { cardNumber: "6011111111111117", expiry: "11/28" }, // Discover
];
const TEST_ROUTING_NUMBERS = ["011000015", "021000021", "121000358"];
const MISREAD_CHANCE = 0.25;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];
const randomDigits = (length: number) =>
  Array.from({ length }, (_, i) =>
    i === 0
      ? 1 + Math.floor(Math.random() * 9)
      : Math.floor(Math.random() * 10),
  ).join("");

function misreadOneDigit(digits: string): string {
  const index = Math.floor(Math.random() * digits.length);
  const wrong =
    (Number(digits[index]) + 1 + Math.floor(Math.random() * 8)) % 10;
  return digits.slice(0, index) + wrong + digits.slice(index + 1);
}

export class MockOcrService implements OcrService {
  async scanCard(_imageUri: string): Promise<CardScanResult> {
    await sleep(1200);
    return pick(TEST_CARDS);
  }

  async scanCheck(_imageUri: string): Promise<CheckScanResult> {
    await sleep(1500);
    const routingNumber = pick(TEST_ROUTING_NUMBERS);
    return {
      routingNumber:
        Math.random() < MISREAD_CHANCE
          ? misreadOneDigit(routingNumber)
          : routingNumber,
      accountNumber: randomDigits(10),
      checkNumber: String(1000 + Math.floor(Math.random() * 9000)),
    };
  }
}
