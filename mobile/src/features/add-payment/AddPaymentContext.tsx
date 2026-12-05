import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as Crypto from "expo-crypto";
import type { PaymentMethod } from "../../api/payments";

/** Everything the technician has entered so far, across all the Add Payment screens. */
export type PaymentDraft = {
  amountText: string; // what was typed, e.g. "125.50"
  customerName: string;
  method: PaymentMethod | null;
  // Card
  cardNumber: string;
  expiry: string;
  cvv: string;
  // Check
  routingNumber: string;
  accountNumber: string;
  checkNumber: string;
  checkScanned: boolean;
  manuallyCorrected: boolean;
};

const EMPTY_DRAFT: PaymentDraft = {
  amountText: "",
  customerName: "",
  method: null,
  cardNumber: "",
  expiry: "",
  cvv: "",
  routingNumber: "",
  accountNumber: "",
  checkNumber: "",
  checkScanned: false,
  manuallyCorrected: false,
};

type ContextValue = {
  draft: PaymentDraft;
  update: (changes: Partial<PaymentDraft>) => void;
  /** The idempotency key for this payment attempt (created on first use). */
  getIdempotencyKey: () => string;
};

const AddPaymentContext = createContext<ContextValue | null>(null);

export function AddPaymentProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<PaymentDraft>(EMPTY_DRAFT);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);

  const update = useCallback((changes: Partial<PaymentDraft>) => {
    setDraft((current) => ({ ...current, ...changes }));
    // Changing the payment makes it a NEW payment, so it needs a new key.
    // A plain retry (no changes) keeps the same key -> no double charge.
    setIdempotencyKey(null);
  }, []);

  const getIdempotencyKey = useCallback(() => {
    if (idempotencyKey) return idempotencyKey;
    const key = Crypto.randomUUID();
    setIdempotencyKey(key);
    return key;
  }, [idempotencyKey]);

  const value = useMemo(
    () => ({ draft, update, getIdempotencyKey }),
    [draft, update, getIdempotencyKey],
  );
  return (
    <AddPaymentContext.Provider value={value}>
      {children}
    </AddPaymentContext.Provider>
  );
}

export function useAddPayment() {
  const context = useContext(AddPaymentContext);
  if (!context)
    throw new Error("useAddPayment must be used inside <AddPaymentProvider>");
  return context;
}
