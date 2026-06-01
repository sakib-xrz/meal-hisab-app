import { router } from "expo-router";
import { Text, View } from "react-native";

import { StaggerList } from "@/components/ui/animated-view";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { MetricTile } from "@/components/ui/metric-tile";
import { Screen } from "@/components/ui/screen";
import { SectionHeader } from "@/components/ui/section-header";
import { ShimmerCard, ShimmerMetricTile } from "@/components/ui/shimmer";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import { useBazaarSummary } from "@/lib/queries/bazaars";
import {
  formatDisplayDate,
  formatShortDate,
  getMonthRange,
} from "@/lib/utils/dates";
import { formatBdt } from "@/lib/utils/format";

export default function BazaarSummaryScreen() {
  const { from, to } = getMonthRange();
  const summaryQuery = useBazaarSummary(from, to);
  const { onRefresh } = usePullToRefresh(() =>
    summaryQuery.refetch(),
  );

  const summary = summaryQuery.data;
  const hasData = Boolean(
    summary &&
      (summary.totalAmount > 0 ||
        summary.entryCount > 0 ||
        summary.byBuyer.length > 0 ||
        summary.byDate.length > 0),
  );
  const showSkeleton =
    summaryQuery.isLoading || (summaryQuery.isFetching && !summary);

  return (
    <Screen
      edges={[]}
      subtitle={`${formatShortDate(from)} - ${formatShortDate(to)}`}
      onRefresh={onRefresh}
    >
      {summaryQuery.error ? (
        <ErrorState
          message={
            summaryQuery.error instanceof Error
              ? summaryQuery.error.message
              : "Failed to load"
          }
          onRetry={() => summaryQuery.refetch()}
        />
      ) : null}

      {showSkeleton ? (
        <View className="gap-4">
          <ShimmerMetricTile className="mb-2" />
          <ShimmerMetricTile />
          <SectionHeader title="By buyer" className="mt-2" />
          <View className="gap-3">
            <ShimmerCard />
            <ShimmerCard />
          </View>
        </View>
      ) : summary && hasData ? (
        <>
          <MetricTile
            label="Total bazaar cost"
            value={formatBdt(summary.totalAmount)}
            icon="shopping-cart"
            tone="accent"
            className="mb-3"
          />
          <MetricTile
            label="Entries this month"
            value={String(summary.entryCount)}
            icon="receipt-long"
            tone="primary"
            className="mb-4"
          />

          <SectionHeader title="By buyer" className="mt-0" />
          <View className="mb-4 gap-3.5">
            <StaggerList staggerMs={40}>
              {summary.byBuyer.map((buyer) => (
                <Card variant="glass" key={buyer.memberId}>
                  <View className="flex-row items-center justify-between gap-3">
                    <View className="flex-1">
                      <Text className="font-sans text-base font-semibold text-foreground">
                        {buyer.fullName}
                      </Text>
                      <Text className="mt-1 font-sans text-xs text-muted">
                        {buyer.entryCount} trip
                        {buyer.entryCount === 1 ? "" : "s"}
                      </Text>
                    </View>
                    <Badge label={formatBdt(buyer.totalAmount)} variant="primary" />
                  </View>
                </Card>
              ))}
            </StaggerList>
          </View>

          <SectionHeader title="By date" />
          <View className="mb-6 gap-3.5">
            <StaggerList staggerMs={35}>
              {summary.byDate.map((day) => (
                <Card variant="glass" key={day.date}>
                  <View className="flex-row items-center justify-between gap-3">
                    <Text className="flex-1 font-sans text-base font-semibold text-foreground">
                      {formatDisplayDate(day.date)}
                    </Text>
                    <Badge label={formatBdt(day.totalAmount)} variant="primary" />
                  </View>
                </Card>
              ))}
            </StaggerList>
          </View>
        </>
      ) : summaryQuery.isSuccess ? (
        <EmptyState
          title="No bazaar data"
          description="No bazaar entries have been recorded for this month yet."
          actionLabel="Add entry"
          onAction={() => router.push("/(app)/bazaar/add")}
        />
      ) : null}
    </Screen>
  );
}
