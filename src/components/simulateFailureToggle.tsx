import { useState } from "react";
import { simulate } from "../api/claimsAPI";

interface SimulateFailureToggleProps {
  flag: keyof typeof simulate;
  label: string;
}

export function SimulateFailureToggle({ flag, label }: SimulateFailureToggleProps) {
  const [enabled, setEnabled] = useState(simulate[flag]);

  return (
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input
        type="checkbox"
        checked={enabled}
        onChange={(e) => {
          setEnabled(e.target.checked);
          simulate[flag] = e.target.checked;
        }}
      />
      {label}
    </label>
  );
}