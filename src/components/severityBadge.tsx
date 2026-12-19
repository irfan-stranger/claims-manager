import type { Severity } from "../features/claims/types";

const SEVERITY_CONFIG: Record<Severity, { label: string; className: string }> = {
  high:   { label: "High",   className: "bg-red-100 text-red-900" },
  medium: { label: "Medium", className: "bg-amber-100 text-amber-900" },
  low:    { label: "Low",    className: "bg-slate-100 text-slate-800" },
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { label, className } = SEVERITY_CONFIG[severity];
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}