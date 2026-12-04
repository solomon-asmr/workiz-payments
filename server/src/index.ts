import express from "express";

const app = express();
app.use(express.json()); // lets us read JSON bodies, e.g. { "email": "..." }

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// Railway gives us PORT in production; locally we use 3000
const port = Number(process.env.PORT) || 3000;
app.listen(port, "0.0.0.0", () =>
  console.log(`Server running on port ${port}`),
);
