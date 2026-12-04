import express from "express";
import { redis } from "./redis";

const app = express();
app.use(express.json());

app.get("/health", async (_req, res) => {
  const pong = await redis.ping(); // Redis replies "PONG" if it's alive
  res.json({ ok: true, redis: pong });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, "0.0.0.0", () =>
  console.log(`Server running on port ${port}`),
);
