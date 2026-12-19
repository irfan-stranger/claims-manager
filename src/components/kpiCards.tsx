import { useMemo } from "react";
import type { Claim } from "../features/claims/types";
import { computeKpis } from "../features/claims/utils/stats";

interface KpiCardsProps {
  claims: Claim[];
}

export function KpiCards({ claims }: KpiCardsProps) {
  const kpis = useMemo(() => computeKpis(claims), [claims]);

  const items = [
    { label: "Open claims", value: kpis.open, valueClass: "text-slate-900" },
    { label: "At risk of SLA", value: kpis.atRisk, valueClass: "text-red-700" },
    { label: "Unassigned", value: kpis.unassigned, valueClass: "text-amber-400" },
  ];

  return (
    <section aria-label="Key metrics">
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <dt className="text-sm text-slate-600">{item.label}</dt>
            <dd className={`mt-1 text-3xl font-semibold ${item.valueClass}`}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}