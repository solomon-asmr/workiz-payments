import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import type {
  PaymentFilters,
  PaymentMethod,
  PaymentStatus,
} from "../../../api/payments";
import { usePaymentList } from "../../../hooks/usePayments";
import { Card } from "../../../components/Card";
import { Chip } from "../../../components/Chip";
import { DateField } from "../../../components/DateField";
import { PaymentCard } from "../../../components/PaymentCard";
import { colors, fonts, spacing } from "../../../theme";
import { formatMoney } from "../../../utils/format";
import {
  addDays,
  endOfDay,
  presetRange,
  startOfDay,
  type ReportRange,
} from "../../../utils/dates";

const RANGES: { value: ReportRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "7 days" },
  { value: "month", label: "30 days" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Custom" },
];
const METHODS: { value: PaymentMethod | undefined; label: string }[] = [
  { value: undefined, label: "All methods" },
  { value: "card", label: "Card" },
  { value: "check", label: "Check" },
];
const STATUSES: { value: PaymentStatus | undefined; label: string }[] = [
  { value: undefined, label: "All statuses" },
  { value: "succeeded", label: "Paid" },
  { value: "failed", label: "Failed" },
];

/** Turns the selected range into from/to timestamps for the server. */
function rangeToFilters(
  range: ReportRange,
  customFrom: Date,
  customTo: Date,
): Pick<PaymentFilters, "from" | "to"> {
  if (range === "all") return {};
  if (range === "custom")
    return {
      from: startOfDay(customFrom).getTime(),
      to: endOfDay(customTo).getTime(),
    };
  return presetRange(range);
}

export default function ReportsScreen() {
  // Home's "Needs attention" opens this screen with ?status=failed&range=today
  const params = useLocalSearchParams<{
    status?: PaymentStatus;
    range?: ReportRange;
  }>();

  const [range, setRange] = useState<ReportRange>("month");
  const [customFrom, setCustomFrom] = useState(() => addDays(new Date(), -7));
  const [customTo, setCustomTo] = useState(() => new Date());
  const [method, setMethod] = useState<PaymentMethod | undefined>(undefined);
  const [status, setStatus] = useState<PaymentStatus | undefined>(undefined);

  // When we arrive with new params (the tab may already be open), apply them
  useEffect(() => {
    if (params.status) setStatus(params.status);
    if (params.range) setRange(params.range);
  }, [params.status, params.range]);

  const filters: PaymentFilters = {
    ...rangeToFilters(range, customFrom, customTo),
    method,
    status,
  };
  const list = usePaymentList(filters);
  const totals = list.data?.totals;

  const header = (
    <View>
      {/* Filters */}
      <Text style={styles.filterLabel}>Date range</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {RANGES.map((r) => (
          <Chip
            key={r.value}
            label={r.label}
            selected={range === r.value}
            onPress={() => setRange(r.value)}
          />
        ))}
      </ScrollView>

      {range === "custom" ? (
        <View style={styles.dates}>
          <DateField
            label="From"
            value={customFrom}
            maximumDate={customTo}
            onChange={setCustomFrom}
          />
          <DateField
            label="To"
            value={customTo}
            minimumDate={customFrom}
            maximumDate={new Date()}
            onChange={setCustomTo}
          />
        </View>
      ) : null}

      <Text style={styles.filterLabel}>Method</Text>
      <View style={styles.chips}>
        {METHODS.map((m) => (
          <Chip
            key={m.label}
            label={m.label}
            selected={method === m.value}
            onPress={() => setMethod(m.value)}
          />
        ))}
      </View>

      <Text style={styles.filterLabel}>Status</Text>
      <View style={styles.chips}>
        {STATUSES.map((s) => (
          <Chip
            key={s.label}
            label={s.label}
            selected={status === s.value}
            onPress={() => setStatus(s.value)}
          />
        ))}
      </View>

      {/* Totals for the current filters */}
      <Card style={styles.totals}>
        {totals ? (
          <>
            <View style={{ flex: 1 }}>
              <Text style={styles.totalsLabel}>Collected</Text>
              <Text style={styles.totalsAmount}>
                {formatMoney(totals.collectedCents)}
              </Text>
            </View>
            <View style={styles.totalsSide}>
              <Text style={styles.totalsCount}>{totals.count} payments</Text>
              <Text style={[styles.totalsSmall, { color: colors.success }]}>
                {totals.succeededCount} paid
              </Text>
              <Text style={[styles.totalsSmall, { color: colors.danger }]}>
                {totals.failedCount} failed
              </Text>
            </View>
          </>
        ) : (
          <ActivityIndicator color={colors.slate} style={{ flex: 1 }} />
        )}
      </Card>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Payments</Text>
      </View>

      <FlatList
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.content}
        data={list.data?.items ?? []}
        keyExtractor={(payment) => payment.id}
        renderItem={({ item }) => <PaymentCard payment={item} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          list.isPending ? undefined : list.isError ? (
            <Text style={styles.error}>{list.error.message}</Text>
          ) : (
            <Text style={styles.empty}>No payments match these filters.</Text>
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={list.isRefetching}
            onRefresh={() => void list.refetch()}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.slate },
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.slate,
  },
  headerTitle: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    color: colors.primary,
  },
  content: { padding: spacing.md, paddingBottom: 120 },
  filterLabel: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dates: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.md },
  totals: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
    minHeight: 84,
  },
  totalsLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  totalsAmount: { fontFamily: fonts.bold, fontSize: 26, color: colors.slate },
  totalsSide: { alignItems: "flex-end" },
  totalsCount: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  totalsSmall: { fontFamily: fonts.medium, fontSize: 13 },
  empty: {
    fontFamily: fonts.regular,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.lg,
  },
  error: {
    fontFamily: fonts.medium,
    color: colors.danger,
    textAlign: "center",
    marginTop: spacing.lg,
  },
});
