import { detectCardBrand, onlyDigits } from "../shared/validation";

/** "4242424242424242" -> "4242 4242 4242 4242"; Amex -> "3782 822463 10005" */
export function formatCardNumberInput(text: string): string {
  const digits = onlyDigits(text).replace(/\D/g, "").slice(0, 19);
  const groups =
    detectCardBrand(digits) === "amex" ? [4, 6, 5] : [4, 4, 4, 4, 3];
  const parts: string[] = [];
  let index = 0;
  for (const size of groups) {
    if (index >= digits.length) break;
    parts.push(digits.slice(index, index + size));
    index += size;
  }
  return parts.join(" ");
}

/** "1228" -> "12/28" (adds the slash while typing) */
export function formatExpiryInput(text: string): string {
  const digits = text.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits;
}

/** Keeps only a valid money format while typing: digits, one dot, max 2 decimals. */
export function formatAmountInput(text: string): string {
  const clean = text.replace(/,/g, ".").replace(/[^\d.]/g, "");
  const [whole, ...rest] = clean.split(".");
  if (rest.length === 0) return whole.slice(0, 6);
  return `${whole.slice(0, 6)}.${rest.join("").slice(0, 2)}`;
}
