import express from "express";
import type { Request, Response, NextFunction } from "express";
import { redis } from "./redis";
import { authRouter } from "./auth/auth.routes";
import { paymentsRouter } from "./payments/payments.routes";

const app = express();
app.use(express.json());

app.get("/health", async (_req, res) => {
  const pong = await redis.ping();
  res.json({ ok: true, redis: pong });
});

app.use("/auth", authRouter); // all auth routes live under /auth
app.use("/payments", paymentsRouter);
// Unknown route
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Any unexpected error ends up here, so the app always gets JSON back
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again" });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, "0.0.0.0", () =>
  console.log(`Server running on port ${port}`),
);
