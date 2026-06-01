import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Toast from "react-native-toast-message";

import {
  BazaarEntryForm,
  BazaarEntryFormIntro,
  bazaarEntrySchema,
  type BazaarEntryFormValues,
} from "@/components/bazaar/bazaar-entry-form";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import { ApiError } from "@/lib/api/client";
import { useCreateBazaarEntry } from "@/lib/queries/bazaars";
import { useMembers } from "@/lib/queries/members";
import { todayApiDate } from "@/lib/utils/dates";

export default function AddBazaarScreen() {
  const createMutation = useCreateBazaarEntry();
  const [buyerSearch, setBuyerSearch] = useState("");
  const [buyerPickerOpen, setBuyerPickerOpen] = useState(false);
  const membersQuery = useMembers({
    status: "ACTIVE",
    limit: 50,
    search: buyerSearch.trim() || undefined,
  });
  const { onRefresh } = usePullToRefresh(() =>
    membersQuery.refetch(),
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BazaarEntryFormValues>({
    resolver: zodResolver(bazaarEntrySchema),
    defaultValues: {
      bazaarDate: todayApiDate(),
      buyerMemberId: "",
      totalAmount: "",
      note: "",
    },
  });

  const members = membersQuery.data ?? [];

  const onSubmit = (values: BazaarEntryFormValues) => {
    createMutation.mutate(
      {
        bazaarDate: values.bazaarDate,
        buyerMemberId: values.buyerMemberId,
        totalAmount: parseFloat(values.totalAmount),
        note: values.note.trim(),
      },
      {
        onSuccess: () => {
          Toast.show({ type: "success", text1: "Bazaar entry added" });
          router.back();
        },
        onError: (err) => {
          Toast.show({
            type: "error",
            text1: "Could not add entry",
            text2:
              err instanceof ApiError ? err.message : "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <Screen
      edges={[]}
      keyboardAvoid
      scrollEnabled={!buyerPickerOpen}
      onRefresh={onRefresh}
    >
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

      <Button
        title="Add bazaar entry"
        leftIcon="add-shopping-cart"
        loading={createMutation.isPending}
        onPress={handleSubmit(onSubmit)}
      />
    </Screen>
  );
}
