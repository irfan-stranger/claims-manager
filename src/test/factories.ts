import type { Claim } from "../features/claims/types";

export const makeClaim = (over: Partial<Claim> = {}): Claim => ({
  id: "CLM-1",
  policyHolder: "Test User",
  type: "Auto",
  amount: 100,
  status: "new",
  severity: "low",
  assignee: null,
  slaDueAt: "2030-01-10T00:00:00Z",
  filedAt: "2030-01-01T00:00:00Z",
  notes: [],
  ...over,
});