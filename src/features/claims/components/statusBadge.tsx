import type { Status } from "../types";

export const STATUS_CONFIG: Record<Status, { label: string; className: string }> = {
  new:           { label: "New",           className: "bg-blue-100 text-blue-900" },
  investigating: { label: "Investigating", className: "bg-purple-100 text-purple-900" },
  awaiting_docs: { label: "Awaiting docs", className: "bg-amber-100 text-amber-900" },
  approved:      { label: "Approved",      className: "bg-green-100 text-green-900" },
  escalated:     { label: "Escalated",     className: "bg-red-100 text-red-900" },
};

export function StatusBadge({ status }: { status: Status }) {
  const { label, className } = STATUS_CONFIG[status];
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}