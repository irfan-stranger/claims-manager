import { useCallback, useEffect, useMemo } from "react";
import { useClaims } from "./hooks/useClaims";
import { useClaimFilters, type SortKey } from "./hooks/useClaimFilters";
import { selectClaims } from "./utils/selectClaims";
import { KpiCards } from "./components/kpiCards";
import { StatusChart } from "./components/statusChart";
import { FilterBar } from "../../components/filterBar";
import { ClaimsTable } from "../../components/claimsTable";
import { ClaimDrawer } from "./components/claimDrawer";
import { Skeleton } from "../../components/skeleton";
import { EmptyState } from "../../components/emptyState";
import { ErrorState } from "../../components/errorState";

export function ClaimsPage() {
  const { data, isError, error, refetch, isFetching } = useClaims();
  const { filters, update, reset } = useClaimFilters();
  const { q, status, severity, sort, claim: claimId } = filters;

  const visible = useMemo(
    () => (data ? selectClaims(data, { q, status, severity, sort }) : []),
    [data, q, status, severity, sort]
  );
  const selected = data?.find((c) => c.id === claimId) ?? null;

  const handleSort = useCallback((key: SortKey) => update({ sort: key }), [update]);
  const handleOpen = useCallback((id: string) => update({ claim: id }, false), [update]);
  const handleClose = useCallback(() => {
    if (claimId) update({ claim: null });
  }, [claimId, update]);
  const handleRetry = useCallback(() => {
    void refetch();
  }, [refetch]);

  useEffect(() => {
    if (data && claimId && !selected) update({ claim: null });
  }, [data, claimId, selected, update]);

  if (data === undefined) {
    return isError ? (
      <ErrorState
        message={error?.message ?? "Could not load claims."}
        onRetry={handleRetry}
      />
    ) : (
      <Skeleton rows={8} />
    );
  }

  return (
    <div className="space-y-4">
      {isError && (
        <ErrorState
          message="Couldn't refresh claims. Showing the last loaded data."
          onRetry={handleRetry}
          isRetrying={isFetching}
        />
      )}

      <div className="grid gap-4 grid-cols-1">
        <div>
          <KpiCards claims={data} />
        </div>
        <StatusChart claims={data} />
      </div>

      {data.length === 0 ? (
        <EmptyState
          title="No claims to manager"
          description="New claims will appear here as they are filed."
        />
      ) : (
        <>
          <FilterBar filters={filters} update={update} resultCount={visible.length} />
          {visible.length === 0 ? (
            <EmptyState onClear={reset} />
          ) : (
            <ClaimsTable
              claims={visible}
              sort={sort}
              onSort={handleSort}
              onOpen={handleOpen}
            />
          )}
        </>
      )}

      <ClaimDrawer claim={selected} onClose={handleClose} />
    </div>
  );
}