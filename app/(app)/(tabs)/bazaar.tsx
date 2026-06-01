import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Toast from "react-native-toast-message";

import { ActionRow } from "@/components/ui/action-row";
import { StaggerList } from "@/components/ui/animated-view";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  ConfirmSheet,
  useBottomSheetModal,
} from "@/components/ui/bottom-sheet-modal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Screen } from "@/components/ui/screen";
import { ShimmerCard } from "@/components/ui/shimmer";
import { useAuth } from "@/context/auth-provider";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import { ApiError } from "@/lib/api/client";
import type { BazaarEntry } from "@/lib/api/types";
import { useBazaarsList, useDeleteBazaarEntry } from "@/lib/queries/bazaars";
import {
  formatDisplayDate,
  formatShortDate,
  getMonthRange,
} from "@/lib/utils/dates";
import { formatBdt } from "@/lib/utils/format";

function BazaarEntryCard({
  entry,
  canEdit,
  onEdit,
  onDelete,
}: {
  entry: BazaarEntry;
  canEdit: boolean;
  onEdit: (entry: BazaarEntry) => void;
  onDelete: (entry: BazaarEntry) => void;
}) {
  return (
    <Card variant="glass">
      <View className="mb-3 flex-row items-start justify-between gap-3">
        <View className="flex-1 flex-row items-center">
          <Avatar
            uri={entry.buyer.avatarUrl}
            name={entry.buyer.fullName}
            size="sm"
            className="mr-3"
          />
          <View className="flex-1">
            <Text className="mb-1 font-sans text-xs text-muted">
              {formatDisplayDate(entry.bazaarDate)}
            </Text>
            <Text className="font-sans text-base font-semibold text-foreground">
              {entry.buyer.fullName}
            </Text>
            {entry.buyer.roomNo ? (
              <Text className="mt-0.5 font-sans text-xs text-muted">
                Room {entry.buyer.roomNo}
              </Text>
            ) : null}
          </View>
        </View>
        <Badge label={formatBdt(entry.totalAmount)} variant="primary" />
      </View>
      {entry.note ? (
        <Text className="font-sans text-sm italic text-muted">
          {entry.note}
        </Text>
      ) : null}

      {canEdit ? (
        <View className="mt-3 flex-row gap-2 border-t border-border pt-3">
          <Pressable
            onPress={() => onEdit(entry)}
            hitSlop={8}
            className="h-9 flex-row items-center rounded-md bg-primary-soft px-3 active:opacity-80"
            accessibilityRole="button"
          >
            <MaterialIcons name="edit" size={16} color="#0b4f4a" />
            <Text className="ml-1.5 font-sans text-sm font-semibold text-primary-dark">
              Edit
            </Text>
          </Pressable>
          <Pressable
            onPress={() => onDelete(entry)}
            hitSlop={8}
            className="h-9 flex-row items-center rounded-md bg-danger-soft px-3 active:opacity-80"
            accessibilityRole="button"
          >
            <MaterialIcons name="delete-outline" size={17} color="#d9385e" />
            <Text className="ml-1.5 font-sans text-sm font-semibold text-danger">
              Delete
            </Text>
          </Pressable>
        </View>
      ) : null}
    </Card>
  );
}

export default function BazaarScreen() {
  const { isManagerOrAbove } = useAuth();
  const { from, to } = getMonthRange();
  const deleteMutation = useDeleteBazaarEntry();
  const [deleteTarget, setDeleteTarget] = useState<BazaarEntry | null>(null);
  const deleteSheet = useBottomSheetModal();

  const listQuery = useBazaarsList(from, to);
  const { onRefresh } = usePullToRefresh(() => listQuery.refetch());
  const entries = listQuery.data?.entries ?? [];

  const handleEdit = (entry: BazaarEntry) => {
    router.push({
      pathname: "/(app)/bazaar/[id]",
      params: { id: entry.id },
    });
  };

  const handleDelete = (entry: BazaarEntry) => {
    setDeleteTarget(entry);
    deleteSheet.open();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        Toast.show({ type: "success", text1: "Bazaar entry deleted" });
        deleteSheet.close();
        setDeleteTarget(null);
      },
      onError: (err) => {
        Toast.show({
          type: "error",
          text1: "Delete failed",
          text2: err instanceof ApiError ? err.message : "Something went wrong",
        });
      },
    });
  };

  const showSkeleton =
    listQuery.isLoading || (listQuery.isFetching && entries.length === 0);

  return (
    <>
      <Screen
        title="Bazaar"
        subtitle={`${formatShortDate(from)} - ${formatShortDate(to)}`}
        onRefresh={onRefresh}
        contentClassName="pt-2"
        footer={
          isManagerOrAbove ? (
            <Button
              title="Add bazaar entry"
              leftIcon="add-shopping-cart"
              size="lg"
              onPress={() => router.push("/(app)/bazaar/add")}
            />
          ) : undefined
        }
      >
        {listQuery.error ? (
          <ErrorState
            message={
              listQuery.error instanceof Error
                ? listQuery.error.message
                : "Failed to load"
            }
            onRetry={() => listQuery.refetch()}
          />
        ) : null}

        {showSkeleton ? (
          <View className="gap-3">
            <ShimmerCard />
            <ShimmerCard />
            <ShimmerCard />
          </View>
        ) : entries.length > 0 ? (
          <View className="gap-3.5">
            <StaggerList staggerMs={40}>
              {entries.map((entry) => (
                <BazaarEntryCard
                  key={entry.id}
                  entry={entry}
                  canEdit={isManagerOrAbove}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </StaggerList>
          </View>
        ) : listQuery.isSuccess && entries.length === 0 ? (
          <EmptyState
            title="No bazaar entries"
            description={
              isManagerOrAbove
                ? "Log market trips to track bazaar cost for meal rate."
                : "No bazaar entries in this period."
            }
            actionLabel={isManagerOrAbove ? "Add entry" : undefined}
            onAction={
              isManagerOrAbove
                ? () => router.push("/(app)/bazaar/add")
                : undefined
            }
          />
        ) : null}

        <Link href="/(app)/bazaar/summary" asChild>
          <ActionRow
            className="mt-4"
            title="Monthly summary"
            subtitle="Totals by buyer and date"
            icon="shopping-bag"
            tone="accent"
          />
        </Link>
      </Screen>
      <ConfirmSheet
        sheetRef={deleteSheet.ref}
        title="Delete bazaar entry"
        description={
          deleteTarget
            ? `Remove ${deleteTarget.buyer.fullName}'s entry on ${formatDisplayDate(deleteTarget.bazaarDate)} (${formatBdt(deleteTarget.totalAmount)})?`
            : "Remove this bazaar entry?"
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
