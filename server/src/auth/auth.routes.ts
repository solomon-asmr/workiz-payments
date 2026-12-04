import { Router } from "express";
import crypto from "node:crypto";
import { z } from "zod";
import { redis } from "../redis";
import { requireAuth } from "./auth.middleware";

// The only valid user (fake credentials from the assignment)
const DEMO_USER = {
  email: "tech@workiz.com",
  password: "Workiz123!",
  name: "Tech",
};

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

// What a valid login request looks like
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(1, "Password is required"),
});

export const authRouter = Router();

// POST /auth/login
authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid input",
      fields: z.flattenError(parsed.error).fieldErrors,
    });
    return;
  }

  const { email, password } = parsed.data;
  if (email !== DEMO_USER.email || password !== DEMO_USER.password) {
    res.status(401).json({ error: "Wrong email or password" });
    return;
  }

  // 32 random bytes → 64-character token that nobody can guess
  const token = crypto.randomBytes(32).toString("hex");
  // "EX" = expire automatically after 30 days
  await redis.set(`session:${token}`, email, "EX", SESSION_TTL_SECONDS);

  res.json({ token, user: { email: DEMO_USER.email, name: DEMO_USER.name } });
});

// GET /auth/me: "is my saved token still valid?"
authRouter.get("/me", requireAuth, (_req, res) => {
  res.json({ user: { email: DEMO_USER.email, name: DEMO_USER.name } });
});

// POST /auth/logout: erase the session
authRouter.post("/logout", requireAuth, async (_req, res) => {
  await redis.del(`session:${res.locals.token}`);
  res.status(204).end(); // 204 = success, nothing to send back
});
