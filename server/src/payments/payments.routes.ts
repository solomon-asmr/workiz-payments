import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../auth/auth.middleware";
import {
  createPaymentSchema,
  listQuerySchema,
  statsQuerySchema,
} from "./payments.schema";
import * as service from "./payments.service";

export const paymentsRouter = Router();
paymentsRouter.use(requireAuth); // every payments route needs a logged-in user

function badRequest(error: z.ZodError) {
  return { error: "Invalid input", fields: z.flattenError(error).fieldErrors };
}

// POST /payments
paymentsRouter.post("/", async (req, res) => {
  const key = req.header("Idempotency-Key");
  if (!key || !z.uuid().safeParse(key).success) {
    res
      .status(400)
      .json({
        error: "Missing or invalid Idempotency-Key header (must be a UUID)",
      });
    return;
  }

  const parsed = createPaymentSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json(badRequest(parsed.error));
    return;
  }

  const result = await service.createPayment(parsed.data, key);
  switch (result.kind) {
    case "created":
      res.status(201).json({ payment: result.payment });
      return;
    case "replayed":
      res
        .status(200)
        .setHeader("Idempotent-Replayed", "true")
        .json({ payment: result.payment });
      return;
    case "in_progress":
      res
        .status(409)
        .json({ error: "This payment is already being processed" });
      return;
    case "declined":
      res
        .status(402)
        .json({
          error: "Payment was declined. Please try again",
          payment: result.payment,
        });
      return;
    case "lost_response":
      res.status(504).json({ error: "Connection problem. Please try again" });
      return;
  }
});

// GET /payments?from=&to=&method=&status=&limit=
paymentsRouter.get("/", async (req, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json(badRequest(parsed.error));
    return;
  }
  res.json(await service.listPayments(parsed.data));
});

// GET /payments/stats?from=&to=&tz=
paymentsRouter.get("/stats", async (req, res) => {
  const parsed = statsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json(badRequest(parsed.error));
    return;
  }
  const { from, to, tz } = parsed.data;
  res.json(await service.getStats(from, to, tz));
});
