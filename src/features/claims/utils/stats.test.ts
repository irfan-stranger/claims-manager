import { computeKpis, countByStatus } from "./stats";
import type { Claim } from "../types";

const now = new Date("2026-01-01T12:00:00Z");
const make = (over: Partial<Claim>): Claim => ({
  id: "CLM-1", policyHolder: "Test", type: "Auto", amount: 100,
  status: "new", severity: "low", assignee: null,
  slaDueAt: "2026-01-10T00:00:00Z", filedAt: "2026-01-01T00:00:00Z", notes: [],
  ...over,
});

it("ignores approved claims in at-risk and unassigned counts", () => {
  const claims = [
    make({ status: "approved", slaDueAt: "2026-01-01T10:00:00Z" }),
    make({ slaDueAt: "2026-01-01T10:00:00Z" }),                     
    make({ assignee: "Me" }),                                        
  ];
  expect(computeKpis(claims, now)).toEqual({ open: 2, atRisk: 1, unassigned: 1 });
});

it("counts claims per status", () => {
  const counts = countByStatus([make({}), make({}), make({ status: "escalated" })]);
  expect(counts.new).toBe(2);
  expect(counts.escalated).toBe(1);
  expect(counts.approved).toBe(0);
});