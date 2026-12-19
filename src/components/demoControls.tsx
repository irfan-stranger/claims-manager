import { useQueryClient } from "@tanstack/react-query";
import { SimulateFailureToggle } from "./simulateFailureToggle";

export function DemoControls() {
  const queryClient = useQueryClient();

  return (
    <fieldset className="rounded border border-dashed border-slate-300 px-3 py-2">
      <legend className="px-1 text-xs font-medium uppercase tracking-wide text-slate-600">
        Demo controls
      </legend>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SimulateFailureToggle flag="failList" label="Fail loading" />
        <SimulateFailureToggle flag="failUpdate" label="Fail updates" />
        <button
          type="button"
          onClick={() => queryClient.resetQueries({ queryKey: ["claims"] })}
          aria-label="Reload claims data"
          className="rounded border border-slate-400 bg-white px-3 py-1 text-sm font-medium
                     hover:bg-slate-50
                     focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Reload claims
        </button>
      </div>
    </fieldset>
  );
}