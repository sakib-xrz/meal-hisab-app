import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { Text, View } from "react-native";
import { z } from "zod";

import { Card } from "@/components/ui/card";
import { DatePickerField } from "@/components/ui/date-picker-field";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MemberSelect } from "@/components/ui/member-select";
import { Textarea } from "@/components/ui/textarea";
import type { Member } from "@/lib/api/types";

export const bazaarEntrySchema = z.object({
  bazaarDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date"),
  buyerMemberId: z.string().min(1, "Select who went to the market"),
  totalAmount: z
    .string()
    .min(1, "Amount is required")
    .refine((v) => {
      const n = parseFloat(v);
      return Number.isFinite(n) && n > 0;
    }, "Amount must be greater than 0"),
  note: z.string().trim().min(1, "Bazaar list is required"),
});

export type BazaarEntryFormValues = z.infer<typeof bazaarEntrySchema>;

type BazaarEntryFormProps = {
  control: Control<BazaarEntryFormValues>;
  errors: FieldErrors<BazaarEntryFormValues>;
  members: Member[];
  buyerSearch: string;
  onBuyerSearchChange: (text: string) => void;
  onBuyerPickerOpenChange: (open: boolean) => void;
  membersLoading?: boolean;
  membersError?: unknown;
  onMembersRetry?: () => void;
};

export function BazaarEntryForm({
  control,
  errors,
  members,
  buyerSearch,
  onBuyerSearchChange,
  onBuyerPickerOpenChange,
  membersLoading,
  membersError,
  onMembersRetry,
}: BazaarEntryFormProps) {
  return (
    <>
      {membersError ? (
        <ErrorState
          message={
            membersError instanceof Error
              ? membersError.message
              : "Failed to load members"
          }
          onRetry={onMembersRetry}
          className="mb-4"
        />
      ) : null}

      <Card variant="glass" className="mb-4 overflow-visible">
        <View className="gap-4">
          <View>
            <Label>Date</Label>
            <Controller
              control={control}
              name="bazaarDate"
              render={({ field: { onChange, onBlur, value } }) => (
                <DatePickerField
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={errors.bazaarDate?.message}
                />
              )}
            />
          </View>

          <View className="relative z-10">
            <Label>Buyer</Label>
            <Controller
              control={control}
              name="buyerMemberId"
              render={({ field: { onChange, onBlur, value } }) => (
                <MemberSelect
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  members={members}
                  search={buyerSearch}
                  onSearchChange={onBuyerSearchChange}
                  isLoading={membersLoading && members.length === 0}
                  error={errors.buyerMemberId?.message}
                  placeholder="Search and select buyer"
                  onDropdownOpenChange={onBuyerPickerOpenChange}
                />
              )}
            />
          </View>

          <View>
            <Label>Total amount (৳)</Label>
            <Controller
              control={control}
              name="totalAmount"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="1200"
                  keyboardType="decimal-pad"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.totalAmount?.message}
                />
              )}
            />
          </View>

          <View>
            <Label>Bazar list</Label>
            <Controller
              control={control}
              name="note"
              render={({ field: { onChange, onBlur, value } }) => (
                <Textarea
                  placeholder="Rice, fish, vegetables…"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.note?.message}
                />
              )}
            />
          </View>
        </View>
      </Card>
    </>
  );
}

export function BazaarEntryFormIntro() {
  return (
    <Text className="mb-4 font-sans text-sm leading-5 text-muted">
      Record a market trip: date, buyer, total spent, and what you bought.
    </Text>
  );
}
