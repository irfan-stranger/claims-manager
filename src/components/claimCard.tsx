import { memo } from "react";
import type { Claim } from "../features/claims/types";
import { formatCurrency } from "../features/claims/utils/formatCurrency";
import { StatusBadge } from "../features/claims/components/statusBadge";
import { SeverityBadge } from "./severityBadge";
import { SlaBadge } from "../features/claims/components/slaBadge";

interface ClaimCardProps {
  claim: Claim;
  onOpen: (id: string) => void;
}

export const ClaimCard = memo(function ClaimCard({ claim, onOpen }: ClaimCardProps) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="text-align-left">
          <button
            type="button"
            onClick={() => onOpen(claim.id)}
            aria-label={`Open claim ${claim.id} details`}
            className="font-medium text-blue-800 underline
                       focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {claim.id}
          </button>
          <p className="text-sm text-slate-600">
            {claim.policyHolder} · {claim.type}
          </p>
        </div>
        <p className="font-semibold tabular-nums">{formatCurrency(claim.amount)}</p>
      </div>
      <div className="mt-3 flex justify-between flex-wrap gap-2">
        <div className="flex flex-wrap gap-2">
          <SlaBadge slaDueAt={claim.slaDueAt} />
          <StatusBadge status={claim.status} />
          <SeverityBadge severity={claim.severity} />
        </div>

        <p className="text-sm text-slate-700">
          {claim.assignee ? `Assigned to ${claim.assignee}` : "Unassigned"}
        </p>
      </div>
    </article>
  );
});