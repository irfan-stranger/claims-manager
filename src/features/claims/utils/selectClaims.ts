import type { Claim, Severity } from "../types";
import type { Filters, SortKey } from "../hooks/useClaimFilters";

type ListFilters = Pick<Filters, "q" | "status" | "severity" | "sort">;

const SEVERITY_RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

const comparators: Record<SortKey, (a: Claim, b: Claim) => number> = {
  sla: (a, b) => new Date(a.slaDueAt).getTime() - new Date(b.slaDueAt).getTime(),
  amount: (a, b) => b.amount - a.amount,
  severity: (a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity],
};

export function selectClaims(claims: Claim[], f: ListFilters): Claim[] {
  const q = f.q.trim().toLowerCase();

  return claims
    .filter((c) => f.status === "all" || c.status === f.status)
    .filter((c) => f.severity === "all" || c.severity === f.severity)
    .filter(
      (c) =>
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.policyHolder.toLowerCase().includes(q)
    )
    .sort(comparators[f.sort]);
}