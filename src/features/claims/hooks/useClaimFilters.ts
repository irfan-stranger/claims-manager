import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import type { Severity, Status } from "../types";

export type SortKey = "sla" | "amount" | "severity";

export function useClaimFilters() {
  const [params, setParams] = useSearchParams();

  const filters = {
    q: params.get("q") ?? "",
    status: (params.get("status") ?? "all") as Status | "all",
    severity: (params.get("severity") ?? "all") as Severity | "all",
    sort: (params.get("sort") ?? "sla") as SortKey,
    claim: params.get("claim"),
  };

  const update = useCallback(
    (patch: Record<string, string | null>, replace = true) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value && value !== "all") next.set(key, value);
            else next.delete(key);
          }
          return next;
        },
        { replace }
      ),
    [setParams]
  );

  const reset = useCallback(() => setParams({}), [setParams]);

  return { filters, update, reset };
}

export type Filters = ReturnType<typeof useClaimFilters>["filters"];