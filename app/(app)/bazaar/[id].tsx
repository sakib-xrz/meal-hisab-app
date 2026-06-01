import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import Toast from "react-native-toast-message";

import {
  BazaarEntryForm,
  BazaarEntryFormIntro,
  bazaarEntrySchema,
  type BazaarEntryFormValues,
} from "@/components/bazaar/bazaar-entry-form";
import {
  ConfirmSheet,
  useBottomSheetModal,
} from "@/components/ui/bottom-sheet-modal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Screen } from "@/components/ui/screen";
import { Shimmer } from "@/components/ui/shimmer";
import { useAuth } from "@/context/auth-provider";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import { ApiError } from "@/lib/api/client";
import {
  useBazaarEntry,
  useBazaarsList,
  useDeleteBazaarEntry,
  useUpdateBazaarEntry,
} from "@/lib/queries/bazaars";
import { useMembers } from "@/lib/queries/members";
import { formatDisplayDate, getMonthRange } from "@/lib/utils/dates";

export default function EditBazaarEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isManagerOrAbove } = useAuth();
  const { from, to } = useMemo(() => getMonthRange(), []);

  const detailQuery = useBazaarEntry(id ?? "", Boolean(id));
  const listQuery = useBazaarsList(from, to);
  const [buyerSearch, setBuyerSearch] = useState("");
  const [buyerPickerOpen, setBuyerPickerOpen] = useState(false);
  const membersQuery = useMembers({
    status: "ACTIVE",
    limit: 50,
    search: buyerSearch.trim() || undefined,
  });
  const { onRefresh } = usePullToRefresh([
    () => detailQuery.refetch(),
    () => listQuery.refetch(),
    () => membersQuery.refetch(),
  ]);

  const entryFromList = listQuery.data?.entries.find((e) => e.id === id);
  const entry = detailQuery.data ?? entryFromList;
  const isLoading =
    detailQuery.isPending && listQuery.isPending && !entryFromList;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BazaarEntryFormValues>({
    resolver: zodResolver(bazaarEntrySchema),
    values: entry
      ? {
          bazaarDate: entry.bazaarDate,
          buyerMemberId: entry.buyer.memberId,
          totalAmount: String(entry.totalAmount),
          note: entry.note ?? "",
        }
      : undefined,
    defaultValues: {
      bazaarDate: "",
      buyerMemberId: "",
      totalAmount: "",
      note: "",
    },
  });

  const saveMutation = useUpdateBazaarEntry();
  const deleteMutation = useDeleteBazaarEntry();
  const deleteSheet = useBottomSheetModal();

  const members = membersQuery.data ?? [];

  const onSubmit = (values: BazaarEntryFormValues) => {
    saveMutation.mutate(
      {
        bazaarEntryId: id!,
        input: {
          bazaarDate: values.bazaarDate,
          buyerMemberId: values.buyerMemberId,
          totalAmount: parseFloat(values.totalAmount),
          note: values.note.trim(),
        },
      },
      {
        onSuccess: () => {
          Toast.show({ type: "success", text1: "Bazaar entry updated" });
          router.back();
        },
        onError: (err) => {
          Toast.show({
            type: "error",
            text1: "Update failed",
            text2:
              err instanceof ApiError ? err.message : "Something went wrong",
          });
        },
      },
    );
  };

  const confirmDelete = () => {
    deleteMutation.mutate(id!, {
      onSuccess: () => {
        Toast.show({ type: "success", text1: "Entry deleted" });
        deleteSheet.close();
        router.back();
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

  if (!isManagerOrAbove) {
    return (
      <Screen edges={[]} onRefresh={onRefresh}>
        <EmptyState
          title="Access denied"
          description="You do not have permission to edit bazaar entries."
        />
      </Screen>
    );
  }

  if (isLoading) {
    return (
      <Screen
        edges={[]}
        onRefresh={onRefresh}
        keyboardAvoid
        footer={
          <View className="gap-3">
            <Shimmer height={52} borderRadius={12} />
            <Shimmer height={52} borderRadius={12} />
          </View>
        }
      >
        <Shimmer height={120} borderRadius={16} className="mb-4" />
        <Shimmer height={48} borderRadius={12} className="mb-3" />
        <Shimmer height={48} borderRadius={12} />
      </Screen>
    );
  }

  if (!entry) {
    return (
      <Screen edges={[]} onRefresh={onRefresh}>
        <EmptyState title="Not found" description="Bazaar entry not found." />
      </Screen>
    );
  }

  const queryError = detailQuery.error ?? listQuery.error;

  return (
    <>
      <Screen
      edges={[]}
      subtitle={`${formatDisplayDate(entry.bazaarDate)} - ${entry.buyer.fullName}`}
      onRefresh={onRefresh}
      keyboardAvoid
      scrollEnabled={!buyerPickerOpen}
        footer={
          <View className="gap-3">
            <Button
              title="Save changes"
              leftIcon="save"
              loading={saveMutation.isPending}
              onPress={handleSubmit(onSubmit)}
            />
            <Button
              title="Delete entry"
              variant="danger"
              leftIcon="delete-outline"
              onPress={() => deleteSheet.open()}
            />
          </View>
        }
      >
        {queryError ? (
          <ErrorState
            message={
              queryError instanceof Error
                ? queryError.message
                : "Failed to load"
            }
            onRetry={() => {
              void detailQuery.refetch();
              void listQuery.refetch();
            }}
          />
        ) : null}

        <BazaarEntryFormIntro />

        <BazaarEntryForm
          control={control}
          errors={errors}
          members={members}
          buyerSearch={buyerSearch}
          onBuyerSearchChange={setBuyerSearch}
          onBuyerPickerOpenChange={setBuyerPickerOpen}
          membersLoading={membersQuery.isLoading}
          membersError={membersQuery.error}
          onMembersRetry={() => membersQuery.refetch()}
        />
      </Screen>
      <ConfirmSheet
        sheetRef={deleteSheet.ref}
        title="Delete bazaar entry"
        description={`Remove ${entry.buyer.fullName}'s entry on ${formatDisplayDate(entry.bazaarDate)}?`}
        confirmLabel="Delete"
        variant="danger"
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
