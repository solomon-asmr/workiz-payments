// Simulation settings. Can be changed per environment without touching code.
function num(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) ? value : fallback;
}

export const simulation = {
  minLatencyMs: num("SIM_MIN_LATENCY_MS", 600),
  maxLatencyMs: num("SIM_MAX_LATENCY_MS", 1800),
  failRate: num("SIM_FAIL_RATE", 0.15), // payment declined
  lostResponseRate: num("SIM_LOST_RESPONSE_RATE", 0.05), // saved, but the answer "gets lost"
};
