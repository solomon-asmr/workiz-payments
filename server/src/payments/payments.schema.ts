import { z } from "zod";
import {
  detectCardBrand,
  onlyDigits,
  validateAccountNumber,
  validateAmountCents,
  validateCardNumber,
  validateCheckNumber,
  validateCustomerName,
  validateCvv,
  validateExpiry,
  validateRoutingNumber,
} from "../shared/validation";

/** Turns one of our shared validators into a Zod rule. */
function rule(validate: (value: string) => string | null) {
  return z.string().superRefine((value, ctx) => {
    const error = validate(value);
    if (error) ctx.addIssue({ code: "custom", message: error });
  });
}

const base = {
  amountCents: z.number().superRefine((value, ctx) => {
    const error = validateAmountCents(value);
    if (error) ctx.addIssue({ code: "custom", message: error });
  }),
  customerName: rule(validateCustomerName).transform((s) => s.trim()),
};

const cardPayment = z
  .object({
    ...base,
    method: z.literal("card"),
    cardNumber: rule(validateCardNumber).transform(onlyDigits),
    expiry: rule((v) => validateExpiry(v)),
    cvv: z.string(),
  })
  // CVV length depends on the brand (Amex = 4), so we check it with the whole object
  .superRefine((data, ctx) => {
    const error = validateCvv(data.cvv, detectCardBrand(data.cardNumber));
    if (error) ctx.addIssue({ code: "custom", path: ["cvv"], message: error });
  });

const checkPayment = z.object({
  ...base,
  method: z.literal("check"),
  routingNumber: rule(validateRoutingNumber).transform(onlyDigits),
  accountNumber: rule(validateAccountNumber).transform(onlyDigits),
  checkNumber: rule(validateCheckNumber).transform(onlyDigits),
  manuallyCorrected: z.boolean().default(false),
});

// "method" decides which shape applies
export const createPaymentSchema = z.discriminatedUnion("method", [
  cardPayment,
  checkPayment,
]);
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;

export const listQuerySchema = z.object({
  from: z.coerce.number().int().nonnegative().optional(),
  to: z.coerce.number().int().nonnegative().optional(),
  method: z.enum(["card", "check"]).optional(),
  status: z.enum(["succeeded", "failed"]).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(500),
});

export const statsQuerySchema = z.object({
  from: z.coerce.number().int().nonnegative(),
  to: z.coerce.number().int().nonnegative(),
  tz: z
    .string()
    .default("UTC")
    .refine((tz) => {
      try {
        new Intl.DateTimeFormat("en-US", { timeZone: tz });
        return true;
      } catch {
        return false;
      }
    }, "Unknown time zone"),
});
