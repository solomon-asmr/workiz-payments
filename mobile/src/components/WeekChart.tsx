import { StyleSheet, Text, View } from "react-native";
import type { Stats } from "../api/payments";
import { colors, fonts, spacing } from "../theme";
import { addDays, dayKey } from "../utils/dates";
import { formatMoneyShort } from "../utils/format";

const CHART_HEIGHT = 110;

/** Bar chart of money collected per day, last 7 days. Built from plain Views. */
export function WeekChart({ daily }: { daily: Stats["daily"] }) {
  const today = new Date();
  // The server only returns days that had payments, so we fill in the empty days with 0
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    return {
      key: dayKey(date),
      label: date.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2),
      amount: daily[dayKey(date)]?.amountCents ?? 0,
      isToday: i === 6,
    };
  });
  const max = Math.max(...days.map((d) => d.amount), 1);

  return (
    <View style={styles.chart}>
      {days.map((day) => (
        <View key={day.key} style={styles.column}>
          <Text style={styles.value} numberOfLines={1}>
            {day.amount > 0 ? formatMoneyShort(day.amount) : ""}
          </Text>
          <View style={styles.track}>
            <View
              style={[
                styles.bar,
                {
                  height: Math.max(
                    (day.amount / max) * CHART_HEIGHT,
                    day.amount > 0 ? 4 : 2,
                  ),
                  backgroundColor: day.isToday ? colors.primary : colors.slate,
                },
              ]}
            />
          </View>
          <Text style={[styles.label, day.isToday && styles.labelToday]}>
            {day.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  column: { flex: 1, alignItems: "center" },
  value: {
    fontFamily: fonts.medium,
    fontSize: 9,
    color: colors.textMuted,
    marginBottom: 4,
  },
  track: {
    height: CHART_HEIGHT,
    justifyContent: "flex-end",
    width: "100%",
    alignItems: "center",
  },
  bar: { width: "70%", borderRadius: 6 },
  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 6,
  },
  labelToday: { color: colors.slate, fontFamily: fonts.bold },
});
