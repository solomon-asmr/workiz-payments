import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../../../auth/AuthProvider";
import { useStats, usePaymentList } from "../../../hooks/usePayments";
import { Card } from "../../../components/Card";
import { PaymentCard } from "../../../components/PaymentCard";
import { WeekChart } from "../../../components/WeekChart";
import { colors, fonts, radius, spacing } from "../../../theme";
import { formatMoney } from "../../../utils/format";
import {
  presetRange,
  RANGE_LABELS,
  type RangePreset,
} from "../../../utils/dates";

export default function HomeScreen() {
  const router = useRouter();
  const { state, signOut } = useAuth();
  const name = state.status === "signedIn" ? state.user.name : "";

  const [preset, setPreset] = useState<RangePreset>("today");
  const range = presetRange(preset);
  const week = presetRange("week");

  const stats = useStats(range.from, range.to);
  const weekStats = useStats(week.from, week.to);
  const latest = usePaymentList({ limit: 5 });

  const refreshing =
    stats.isRefetching || weekStats.isRefetching || latest.isRefetching;
  function refresh() {
    stats.refetch();
    weekStats.refetch();
    latest.refetch();
  }

  function confirmLogout() {
    Alert.alert(
      "Log out?",
      "You'll need to sign in again to collect payments.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Log out", style: "destructive", onPress: signOut },
      ],
    );
  }

  const s = stats.data;
  const cardShare =
    s && s.collectedCents > 0
      ? s.byMethod.card.amountCents / s.collectedCents
      : 0;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Dark slate header, like the Workiz app */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Workiz Payments</Text>
        <Pressable
          onPress={confirmLogout}
          hitSlop={10}
          accessibilityLabel="Log out"
        >
          <Ionicons name="log-out-outline" size={24} color={colors.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
      >
        <Text style={styles.greeting}>
          Hey {name}, here's how your day is going
        </Text>

        {/* Range picker */}
        <View style={styles.segment}>
          {(Object.keys(RANGE_LABELS) as RangePreset[]).map((key) => (
            <Pressable
              key={key}
              onPress={() => setPreset(key)}
              style={[
                styles.segmentItem,
                preset === key && styles.segmentItemActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  preset === key && styles.segmentTextActive,
                ]}
              >
                {RANGE_LABELS[key]}
              </Text>
            </Pressable>
          ))}
        </View>

        {stats.isPending ? (
          <ActivityIndicator
            color={colors.slate}
            style={{ marginVertical: spacing.xl }}
          />
        ) : stats.isError ? (
          <ErrorBox message={stats.error.message} onRetry={refresh} />
        ) : (
          <>
            {/* Hero: money collected */}
            <Card style={styles.hero}>
              <Text style={styles.heroLabel}>
                Collected · {RANGE_LABELS[preset]}
              </Text>
              <Text style={styles.heroAmount}>
                {formatMoney(s!.collectedCents)}
              </Text>
              <View style={styles.heroRow}>
                <Metric label="Payments" value={String(s!.succeededCount)} />
                <Metric label="Average" value={formatMoney(s!.averageCents)} />
                <Metric
                  label="Success"
                  value={
                    s!.successRate === null
                      ? "–"
                      : `${Math.round(s!.successRate * 100)}%`
                  }
                />
              </View>
            </Card>

            {/* Needs attention: failed payments (like Workiz's "Needs Attention" card) */}
            {s!.failedCount > 0 && (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/reports",
                    params: { status: "failed", range: preset },
                  })
                }
              >
                <Card style={styles.attention}>
                  <View style={styles.bell}>
                    <Ionicons
                      name="notifications"
                      size={18}
                      color={colors.danger}
                    />
                  </View>
                  <Text style={styles.attentionText}>
                    Needs attention{" "}
                    <Text style={{ color: colors.danger }}>
                      ({s!.failedCount} failed)
                    </Text>
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={colors.slate}
                  />
                </Card>
              </Pressable>
            )}

            {/* Card vs check split */}
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>By payment method</Text>
              <View style={styles.splitBar}>
                <View
                  style={{ flex: cardShare, backgroundColor: colors.slate }}
                />
                <View
                  style={{
                    flex: 1 - cardShare,
                    backgroundColor: colors.primary,
                  }}
                />
              </View>
              <View style={styles.legendRow}>
                <Legend
                  color={colors.slate}
                  label="Card"
                  amount={s!.byMethod.card.amountCents}
                  count={s!.byMethod.card.count}
                />
                <Legend
                  color={colors.primary}
                  label="Check"
                  amount={s!.byMethod.check.amountCents}
                  count={s!.byMethod.check.count}
                />
              </View>
            </Card>
          </>
        )}

        {/* Last 7 days chart */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Last 7 days</Text>
          {weekStats.data ? (
            <WeekChart daily={weekStats.data.daily} />
          ) : (
            <ActivityIndicator color={colors.slate} />
          )}
        </Card>

        {/* Latest payments */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Latest payments</Text>
          <Pressable onPress={() => router.push("/reports")} hitSlop={8}>
            <Text style={styles.link}>See all</Text>
          </Pressable>
        </View>
        {latest.isPending ? (
          <ActivityIndicator color={colors.slate} />
        ) : latest.isError ? (
          <ErrorBox message={latest.error.message} onRetry={refresh} />
        ) : latest.data.items.length === 0 ? (
          <Text style={styles.empty}>
            No payments yet. Tap + to collect your first one.
          </Text>
        ) : (
          latest.data.items.map((payment) => (
            <PaymentCard key={payment.id} payment={payment} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function Legend({
  color,
  label,
  amount,
  count,
}: {
  color: string;
  label: string;
  amount: number;
  count: number;
}) {
  return (
    <View style={styles.legend}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>
        {label} · {formatMoney(amount)}{" "}
        <Text style={{ color: colors.textMuted }}>({count})</Text>
      </Text>
    </View>
  );
}

function ErrorBox({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Card style={[styles.section, { alignItems: "center", gap: spacing.sm }]}>
      <Text
        style={{
          fontFamily: fonts.medium,
          color: colors.danger,
          textAlign: "center",
        }}
      >
        {message}
      </Text>
      <Pressable onPress={onRetry}>
        <Text style={styles.link}>Try again</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.slate },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.slate,
  },
  headerTitle: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    color: colors.primary,
  },
  content: {
    padding: spacing.md,
    paddingBottom: 120,
    backgroundColor: colors.background,
    flexGrow: 1,
  },
  greeting: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.md,
  },
  segment: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.md,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  segmentItemActive: { backgroundColor: colors.slate },
  segmentText: { fontFamily: fonts.medium, fontSize: 14, color: colors.slate },
  segmentTextActive: { color: colors.primary },
  hero: { marginBottom: spacing.md },
  heroLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  heroAmount: {
    fontFamily: fonts.bold,
    fontSize: 34,
    color: colors.slate,
    marginVertical: 4,
  },
  heroRow: { flexDirection: "row", marginTop: spacing.sm },
  metricValue: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  metricLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  attention: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  bell: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: "#FDECEA",
    alignItems: "center",
    justifyContent: "center",
  },
  attentionText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.text,
  },
  section: { marginBottom: spacing.md },
  sectionTitle: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.slate,
  },
  splitBar: {
    flexDirection: "row",
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
    marginTop: spacing.sm,
    backgroundColor: colors.background,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
  legend: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontFamily: fonts.medium, fontSize: 13, color: colors.text },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.link },
  empty: {
    fontFamily: fonts.regular,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.md,
  },
});
