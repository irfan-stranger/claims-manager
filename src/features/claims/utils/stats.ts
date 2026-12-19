import type { Claim, Status } from "../types";
import { getSlaRisk } from "./sla";

export const STATUS_ORDER: Status[] = [
  "new",
  "investigating",
  "awaiting_docs",
  "escalated",
  "approved",
];

const isOpen = (claim: Claim) => claim.status !== "approved";

export function computeKpis(claims: Claim[], now: Date = new Date()) {
  const open = claims.filter(isOpen);
  return {
    open: open.length,
    atRisk: open.filter((c) => getSlaRisk(c.slaDueAt, now) !== "on_track").length,
    unassigned: open.filter((c) => !c.assignee).length,
  };
}

export function countByStatus(claims: Claim[]): Record<Status, number> {
  const counts: Record<Status, number> = {
    new: 0,
    investigating: 0,
    awaiting_docs: 0,
    escalated: 0,
    approved: 0,
  };
  for (const claim of claims) {
    counts[claim.status] += 1;
  }
  return counts;
}