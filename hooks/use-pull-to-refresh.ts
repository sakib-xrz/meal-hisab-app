import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { useCallback, useRef } from "react";

type RefetchFn = () => Promise<unknown> | unknown;

/**
 * Returns an onRefresh handler for Screen. Refresh UI state is owned by Screen.
 */
export function usePullToRefresh(
  refetch: RefetchFn | RefetchFn[],
): { onRefresh: () => Promise<void> } {
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  const onRefresh = useCallback(async () => {
    const fns = Array.isArray(refetchRef.current)
      ? refetchRef.current
      : [refetchRef.current];
    await Promise.all(fns.map((fn) => Promise.resolve(fn())));
  }, []);

  return { onRefresh };
}

/** Single batched refetch — avoids multiple query cycles per pull. */
export function usePullToRefreshQueries(
  queryKey: QueryKey,
): { onRefresh: () => Promise<void> } {
  const queryClient = useQueryClient();
  return usePullToRefresh(() =>
    queryClient.refetchQueries({ queryKey }),
  );
}
