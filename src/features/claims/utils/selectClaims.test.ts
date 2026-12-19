import { selectClaims } from "./selectClaims";
import type { Claim } from "../types";
import type { Filters } from "../hooks/useClaimFilters";

const make = (over: Partial<Claim>): Claim => ({
  id: "CLM-1", policyHolder: "Test User", type: "Auto", amount: 100,
  status: "new", severity: "low", assignee: null,
  slaDueAt: "2026-01-10T00:00:00Z", filedAt: "2026-01-01T00:00:00Z", notes: [],
  ...over,
});

const base: Filters = { q: "", status: "all", severity: "all", sort: "sla", claim: null };

const claims = [
  make({ id: "CLM-1", policyHolder: "Ayesha Khan", amount: 500, slaDueAt: "2026-01-05T00:00:00Z" }),
  make({ id: "CLM-2", policyHolder: "Daniel Moore", amount: 900, status: "escalated", severity: "high", slaDueAt: "2026-01-02T00:00:00Z" }),
  make({ id: "CLM-3", policyHolder: "Priya Sharma", amount: 100, slaDueAt: "2026-01-08T00:00:00Z" }),
];

it("sorts by SLA with the soonest due first", () => {
  expect(selectClaims(claims, base).map((c) => c.id)).toEqual(["CLM-2", "CLM-1", "CLM-3"]);
});

it("sorts by amount, highest first", () => {
  expect(selectClaims(claims, { ...base, sort: "amount" }).map((c) => c.id))
    .toEqual(["CLM-2", "CLM-1", "CLM-3"]);
});

it("filters by status and by search text", () => {
  expect(selectClaims(claims, { ...base, status: "escalated" })).toHaveLength(1);
  expect(selectClaims(claims, { ...base, q: "  KHAN " })[0].id).toBe("CLM-1");
});

it("does not mutate the original array", () => {
  const original = [...claims];
  selectClaims(claims, { ...base, sort: "amount" });
  expect(claims).toEqual(original);
});