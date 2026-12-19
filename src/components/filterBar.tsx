import type { Filters } from "../features/claims/hooks/useClaimFilters";
import { STATUS_ORDER } from "../features/claims/utils/stats";
import { STATUS_CONFIG } from "../features/claims/components/statusBadge";

interface FilterBarProps {
  filters: Filters;
  update: (patch: Record<string, string | null>) => void;
  resultCount: number;
}

const fieldClass =
  "rounded border border-slate-300 bg-white px-3 py-2 text-sm " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

export function FilterBar({ filters, update, resultCount }: FilterBarProps) {
  return (
    <form
      role="search"
      aria-label="Filter claims"
      onSubmit={(e) => e.preventDefault()}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor="claim-search" className="text-sm font-medium text-slate-700">
          Search
        </label>
        <input
          id="claim-search"
          type="search"
          placeholder="Claim ID or policyholder"
          value={filters.q}
          onChange={(e) => update({ q: e.target.value })}
          className={fieldClass}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="claim-status" className="text-sm font-medium text-slate-700">
          Status
        </label>
        <select
          id="claim-status"
          value={filters.status}
          onChange={(e) => update({ status: e.target.value })}
          className={fieldClass}
        >
          <option value="all">All statuses</option>
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {STATUS_CONFIG[s].label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="claim-severity" className="text-sm font-medium text-slate-700">
          Severity
        </label>
        <select
          id="claim-severity"
          value={filters.severity}
          onChange={(e) => update({ severity: e.target.value })}
          className={fieldClass}
        >
          <option value="all">All severities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <p aria-live="polite" className="text-sm text-slate-600 sm:pb-2">
        {resultCount} {resultCount === 1 ? "claim" : "claims"}
      </p>
    </form>
  );
}