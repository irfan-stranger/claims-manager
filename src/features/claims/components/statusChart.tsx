import { useMemo } from "react";
import type { Claim } from "../types";
import { countByStatus, STATUS_ORDER } from "../utils/stats";
import { STATUS_CONFIG } from "./statusBadge";

interface StatusChartProps {
  claims: Claim[];
}

export function StatusChart({ claims }: StatusChartProps) {
  const counts = useMemo(() => countByStatus(claims), [claims]);
  const max = Math.max(...Object.values(counts), 1);

  return (
    <section
      aria-labelledby="status-chart-title"
      className="rounded-lg border border-slate-200 bg-white p-4"
    >
      <h2 id="status-chart-title" className="text-xl font-semibold text-slate-900">
        Claims by status
      </h2>

      <ul className="mt-3 space-y-2 grid lg:grid-cols-5 gap-4" aria-hidden="true">
        {STATUS_ORDER.map((status) => (
          <li
            key={status}
            className="flex flex-col gap-2 text-sm"
          >
            <div className="flex justify-between">
            <span className="text-slate-700 font-bold">{STATUS_CONFIG[status].label}</span>
            <span className="text-right tabular-nums text-slate-900 border-slate-200 font-semibold border-1 p-2 w-8 h-8 text-center rounded-full bg-slate-100 flex items-center justify-center rounded-md"
            >
              {counts[status]}
            </span>
            </div>
            <div className="h-3 rounded bg-slate-100">
              <div
                className={`h-3 rounded ${STATUS_CONFIG[status].className.split(" ").find((className) => className.startsWith("bg-")) ?? "bg-slate-700"}`}
                style={{ width: `${(counts[status] / max) * 100}%` }}
              />
            </div>
            
          </li>
        ))}
      </ul>
    </section>
  );
}