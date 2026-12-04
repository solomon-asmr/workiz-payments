// GENERATED FILE. Do not edit here: edit /shared/validation.ts and run `node shared/sync.mjs`

/**
 * Payment validation rules, shared by the mobile app and the server.
 *
 * SOURCE OF TRUTH: edit this file in /shared only, then run `node shared/sync.mjs`
 * to copy it into server/src/shared and mobile/src/shared.
 *
 * Every validator returns an error message (string) or null when the value is valid.
 * No dependencies, so it runs the same in React Native and Node.
 */

export type CardBrand = "visa" | "mastercard" | "amex" | "discover";

export const LIMITS = {
  minAmountCents: 100, // $1.00
  maxAmountCents: 5_000_000, // $50,000.00
} as const;

/** Removes spaces and dashes: "4242 4242-4242" -> "42424242...". */
export function onlyDigits(value: string): string {
  return value.replace(/[\s-]/g, "");
}

/* ----------------------------- Amount ----------------------------- */

/** "125.5" -> 12550 cents. Returns null if the text isn't a valid dollar amount. */
export function parseAmountToCents(text: string): number | null {
  const clean = text.trim().replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const [dollars, cents = ""] = clean.split(".");
  return Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
}

export function validateAmountCents(cents: number): string | null {
  if (!Number.isInteger(cents)) return "Enter a valid amount";
  if (cents < LIMITS.minAmountCents) return "Minimum amount is $1.00";
  if (cents > LIMITS.maxAmountCents) return "Maximum amount is $50,000.00";
  return null;
}

/* ---------------------------- Customer ---------------------------- */

export function validateCustomerName(name: string): string | null {
  const clean = name.trim();
  if (clean.length < 2) return "Enter the customer's name";
  if (clean.length > 60) return "Name is too long (max 60 characters)";
  // Letters from any language, plus spaces, dots, apostrophes and dashes
  if (!/^\p{L}[\p{L} .'-]*$/u.test(clean))
    return "Name can only contain letters, spaces, . ' -";
  return null;
}

/* ------------------------------ Card ------------------------------ */

/** Luhn checksum: every real card number passes it. Catches most typos. */
export function passesLuhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

/** Detects the brand from the first digits (the "IIN"). */
export function detectCardBrand(digits: string): CardBrand | null {
  if (/^4/.test(digits)) return "visa";
  if (/^3[47]/.test(digits)) return "amex";
  if (/^(6011|65|64[4-9])/.test(digits)) return "discover";
  if (/^5[1-5]/.test(digits)) return "mastercard";
  const first4 = Number(digits.slice(0, 4));
  if (first4 >= 2221 && first4 <= 2720) return "mastercard";
  return null;
}

const CARD_LENGTHS: Record<CardBrand, number[]> = {
  visa: [13, 16, 19],
  mastercard: [16],
  amex: [15],
  discover: [16, 17, 18, 19],
};

export function validateCardNumber(input: string): string | null {
  const digits = onlyDigits(input);
  if (!/^\d+$/.test(digits)) return "Card number can only contain digits";
  const brand = detectCardBrand(digits);
  if (!brand)
    return "Card type not supported (Visa, Mastercard, Amex, Discover)";
  if (!CARD_LENGTHS[brand].includes(digits.length))
    return "Card number is the wrong length";
  if (!passesLuhn(digits)) return "Card number is invalid. Check for typos";
  return null;
}

/** Expiry as "MM/YY". A card is valid until the last day of its expiry month. */
export function validateExpiry(
  input: string,
  now: Date = new Date(),
): string | null {
  const match = /^(\d{2})\/(\d{2})$/.exec(input.trim());
  if (!match) return "Use MM/YY";
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return "Month must be 01-12";

  const thisYear = now.getFullYear();
  const thisMonth = now.getMonth() + 1;
  if (year < thisYear || (year === thisYear && month < thisMonth))
    return "Card has expired";
  if (year > thisYear + 20) return "Expiry date is too far in the future";
  return null;
}

export function validateCvv(
  cvv: string,
  brand: CardBrand | null,
): string | null {
  const length = brand === "amex" ? 4 : 3;
  if (!new RegExp(`^\\d{${length}}$`).test(cvv))
    return `CVV must be ${length} digits`;
  return null;
}

/* ------------------------------ Check ----------------------------- */

/**
 * US ABA routing number: 9 digits, a valid Federal Reserve prefix,
 * and the 3-7-1 checksum.
 */
export function validateRoutingNumber(input: string): string | null {
  const digits = onlyDigits(input);
  if (!/^\d{9}$/.test(digits)) return "Routing number must be 9 digits";

  const prefix = Number(digits.slice(0, 2));
  const validPrefix =
    (prefix >= 0 && prefix <= 12) ||
    (prefix >= 21 && prefix <= 32) ||
    (prefix >= 61 && prefix <= 72) ||
    prefix === 80;
  if (!validPrefix) return "Routing number is invalid";

  const d = digits.split("").map(Number);
  const sum =
    3 * (d[0] + d[3] + d[6]) +
    7 * (d[1] + d[4] + d[7]) +
    1 * (d[2] + d[5] + d[8]);
  if (sum % 10 !== 0) return "Routing number is invalid. Check for typos";
  return null;
}

export function validateAccountNumber(input: string): string | null {
  const digits = onlyDigits(input);
  if (!/^\d{4,17}$/.test(digits)) return "Account number must be 4-17 digits";
  return null;
}

export function validateCheckNumber(input: string): string | null {
  const digits = onlyDigits(input);
  if (!/^\d{1,10}$/.test(digits)) return "Check number must be 1-10 digits";
  if (/^0+$/.test(digits)) return "Check number can't be zero";
  return null;
}
