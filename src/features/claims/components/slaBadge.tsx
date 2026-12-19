import { getSlaRisk, formatTimeLeft, type SlaRisk } from "../utils/sla";

const RISK_STYLES: Record<SlaRisk, { prefix: string; className: string }> = {
  breached: { prefix: "Breached", className: "bg-red-100 text-red-900" },
  at_risk:  { prefix: "At risk",  className: "bg-amber-100 text-amber-900" },
  on_track: { prefix: "On track", className: "bg-green-100 text-green-900" },
};

export function SlaBadge({ slaDueAt }: { slaDueAt: string }) {
  const risk = getSlaRisk(slaDueAt);
  const { prefix, className } = RISK_STYLES[risk];
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${className}`}>
      {prefix} · {formatTimeLeft(slaDueAt)}
    </span>
  );
}