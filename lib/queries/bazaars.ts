import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createBazaarEntry,
  deleteBazaarEntry,
  getBazaarEntry,
  getBazaarSummary,
  listBazaars,
  updateBazaarEntry,
} from "@/lib/api/bazaars";
import { queryKeys } from "@/lib/query-keys";
import { invalidateBazaars } from "@/lib/queries/invalidate";

export function useBazaarsList(
  from: string,
  to: string,
  buyerMemberId?: string,
) {
  return useQuery({
    queryKey: queryKeys.bazaars.list(from, to, buyerMemberId),
    queryFn: () => listBazaars({ from, to, buyerMemberId }),
  });
}

export function useBazaarSummary(from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.bazaars.summary(from, to),
    queryFn: () => getBazaarSummary(from, to),
  });
}

export function useBazaarEntry(bazaarEntryId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.bazaars.detail(bazaarEntryId),
    queryFn: () => getBazaarEntry(bazaarEntryId),
    enabled: enabled && Boolean(bazaarEntryId),
  });
}

export function useCreateBazaarEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBazaarEntry,
    onSuccess: async () => {
      await invalidateBazaars(queryClient);
    },
  });
}

export function useUpdateBazaarEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bazaarEntryId,
      input,
    }: {
      bazaarEntryId: string;
      input: Parameters<typeof updateBazaarEntry>[1];
    }) => updateBazaarEntry(bazaarEntryId, input),
    onSuccess: async () => {
      await invalidateBazaars(queryClient);
    },
  });
}

export function useDeleteBazaarEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBazaarEntry,
    onSuccess: async () => {
      await invalidateBazaars(queryClient);
    },
  });
}
