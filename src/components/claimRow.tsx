import { memo } from "react";
import type { Claim } from "../features/claims/types";
import { formatCurrency } from "../features/claims/utils/formatCurrency";
import { StatusBadge } from "../features/claims/components/statusBadge";
import { SeverityBadge } from "./severityBadge";
import { SlaBadge } from "../features/claims/components/slaBadge";

interface ClaimRowProps {
  claim: Claim;
  onOpen: (id: string) => void;
}

export const ClaimRow = memo(function ClaimRow({ claim, onOpen }: ClaimRowProps) {
  return (
    <tr className="border-t border-slate-200 hover:bg-slate-50">
      <th scope="row" className="px-3 py-3 text-left font-normal">
        <button
          type="button"
          onClick={() => onOpen(claim.id)}
          aria-label={`Open claim ${claim.id} details`}
          className="font-medium text-blue-800 underline
                     focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {claim.id}
        </button>
        <div className="text-slate-600">{claim.policyHolder}</div>
      </th>
      <td className="px-3 py-3">{claim.type}</td>
      <td className="px-3 py-3"><SeverityBadge severity={claim.severity} /></td>
      <td className="px-3 py-3 text-right tabular-nums">{formatCurrency(claim.amount)}</td>
      <td className="px-3 py-3"><SlaBadge slaDueAt={claim.slaDueAt} /></td>
      <td className="px-3 py-3"><StatusBadge status={claim.status} /></td>
      <td className="px-3 py-3">
        {claim.assignee ?? <span className="italic text-slate-500">Unassigned</span>}
      </td>
    </tr>
  );
});