import type { CardBrand } from "../shared/validation";

export type PaymentMethod = "card" | "check";
export type PaymentStatus = "succeeded" | "failed";

// What we store in Redis. Note: no full card number, no CVV, no full account number.
export type Payment = {
  id: string;
  number: number; // human-friendly sequential number, e.g. #42
  amountCents: number;
  customerName: string;
  method: PaymentMethod;
  status: PaymentStatus;
  failureReason?: string;
  createdAt: number; // milliseconds since 1970 (UTC)
  card?: { brand: CardBrand; last4: string; expiry: string };
  check?: {
    routingNumber: string;
    accountLast4: string;
    checkNumber: string;
    manuallyCorrected: boolean;
  };
};
