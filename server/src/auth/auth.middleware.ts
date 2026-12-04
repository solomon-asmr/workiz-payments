import type { Request, Response, NextFunction } from "express";
import { redis } from "../redis";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  // The app sends: Authorization: Bearer <token>
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    res.status(401).json({ error: "Not logged in" });
    return;
  }

  // Look the token up in Redis
  const email = await redis.get(`session:${token}`);
  if (!email) {
    res.status(401).json({ error: "Session expired. Please log in again" });
    return;
  }

  // Remember who this is for the rest of the request
  res.locals.token = token;
  res.locals.userEmail = email;
  next(); // let the request continue to the actual route
}
