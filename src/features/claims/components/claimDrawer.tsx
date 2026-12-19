import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Claim, ClaimPatch, Status } from "../types";
import { STATUS_ORDER } from "../utils/stats";
import { formatCurrency, formatDateTime } from "../utils/formatCurrency";
import { useUpdateClaim } from "../hooks/useUpdateClaim";
import { StatusBadge, STATUS_CONFIG } from "./statusBadge";
import { SeverityBadge } from "../../../components/severityBadge";
import { SlaBadge } from "./slaBadge";

interface ClaimDrawerProps {
  claim: Claim | null;
  onClose: () => void;
}

interface Feedback {
  kind: "success" | "error";
  text: string;
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-slate-600">{label}</dt>
      <dd className="mt-0.5 font-medium text-slate-900">{children}</dd>
    </div>
  );
}

const buttonClass =
  "rounded border border-slate-400 bg-white px-3 py-2 text-sm font-medium " +
  "hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

export function ClaimDrawer({ claim, onClose }: ClaimDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { mutate } = useUpdateClaim();
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const isOpen = claim !== null;
  const claimId = claim?.id ?? null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    setFeedback(null);
  }, [claimId]);

  const applyPatch = (patch: Omit<ClaimPatch, "id">, successText: string) => {
    if (!claim) return;
    setFeedback(null);
    mutate(
      { id: claim.id, ...patch },
      {
        onSuccess: () => setFeedback({ kind: "success", text: successText }),
        onError: (error) => setFeedback({ kind: "error", text: error.message }),
      }
    );
  };

  const isMine = claim?.assignee === "Me";

  const toggleAssign = () =>
    isMine
      ? applyPatch({ assignee: null }, "Claim unassigned")
      : applyPatch({ assignee: "Me" }, "Claim assigned to you");

  const changeStatus = (status: Status) =>
    applyPatch({ status }, `Status changed to ${STATUS_CONFIG[status].label}`);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby="claim-drawer-title"
      className="m-0 ml-auto h-full max-h-none w-full max-w-md bg-white p-0 shadow-xl
                 backdrop:bg-slate-900/50"
    >
      {claim && (
        <div className="flex h-full flex-col overflow-y-auto p-5">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h2 id="claim-drawer-title" className="text-lg font-semibold text-slate-900">
                {claim.id}
              </h2>
              <p className="text-sm text-slate-600">{claim.policyHolder}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close claim details"
              className={buttonClass}
            >
              <span aria-hidden="true">✕</span>
            </button>
          </header>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Detail label="Type">{claim.type}</Detail>
            <Detail label="Amount">{formatCurrency(claim.amount)}</Detail>
            <Detail label="Severity"><SeverityBadge severity={claim.severity} /></Detail>
            <Detail label="Status"><StatusBadge status={claim.status} /></Detail>
            <Detail label="SLA"><SlaBadge slaDueAt={claim.slaDueAt} /></Detail>
            <Detail label="Filed">{formatDateTime(claim.filedAt)}</Detail>
            <Detail label="Assignee">{claim.assignee ?? "Unassigned"}</Detail>
          </dl>

          <section
            aria-labelledby="claim-actions-title"
            className="mt-6 space-y-3 border-t border-slate-200 pt-4"
          >
            <h3 id="claim-actions-title" className="text-sm font-semibold text-slate-900">
              Actions
            </h3>

            <button
              type="button"
              onClick={toggleAssign}
              aria-label={isMine ? `Unassign claim ${claim.id} from me` : `Assign claim ${claim.id} to me`}
              className={buttonClass}
            >
              {isMine ? "Unassign me" : "Assign to me"}
            </button>

            <div className="flex flex-col gap-1">
              <label htmlFor="drawer-status" className="text-sm font-medium text-slate-700">
                Change status
              </label>
              <select
                id="drawer-status"
                aria-label={`Change status for claim ${claim.id}`}
                value={claim.status}
                onChange={(e) => changeStatus(e.target.value as Status)}
                className={buttonClass}
              >
                {STATUS_ORDER.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_CONFIG[status].label}
                  </option>
                ))}
              </select>
            </div>

            <p
              role="status"
              className={`min-h-6 text-sm ${
                feedback?.kind === "error" ? "font-medium text-red-700" : "text-green-800"
              }`}
            >
              {feedback?.text}
            </p>
          </section>

          <section aria-labelledby="claim-notes-title" className="mt-6">
            <h3 id="claim-notes-title" className="text-sm font-semibold text-slate-900">
              Notes
            </h3>
            {claim.notes.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">No notes yet.</p>
            ) : (
              <ol className="mt-2 space-y-2 border-l-2 border-slate-200 pl-4 text-sm text-slate-800">
                {/* Index keys are safe here: notes are read-only and never reorder */}
                {claim.notes.map((note, index) => (
                  <li key={index}>{note}</li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
    </dialog>
  );
}