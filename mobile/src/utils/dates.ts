// Date helpers that work in the phone's own time zone.

export const DEVICE_TIME_ZONE =
  Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC";

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** "2026-12-04": the same format the server uses for daily stats. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export type RangePreset = "today" | "week" | "month";

/** Reports also allow "all time" and a custom from/to range. */
export type ReportRange = RangePreset | "all" | "custom";

export const RANGE_LABELS: Record<RangePreset, string> = {
  today: "Today",
  week: "7 days",
  month: "30 days",
};

/** Turns "today" / "week" / "month" into from/to timestamps. */
export function presetRange(
  preset: RangePreset,
  now = new Date(),
): { from: number; to: number } {
  const daysBack = preset === "today" ? 0 : preset === "week" ? 6 : 29;
  return {
    from: startOfDay(addDays(now, -daysBack)).getTime(),
    to: endOfDay(now).getTime(),
  };
}
