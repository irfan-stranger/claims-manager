export type SlaRisk = "breached" | "at_risk" | "on_track";

export function getSlaRisk(slaDueAt: string, now: Date = new Date()): SlaRisk {
  const hours = (new Date(slaDueAt).getTime() - now.getTime()) / 36e5;
  if (hours < 0) return "breached";
  if (hours < 24) return "at_risk";
  return "on_track";
}

export function formatTimeLeft(slaDueAt: string, now: Date = new Date()): string {
  const h = Math.round((new Date(slaDueAt).getTime() - now.getTime()) / 36e5);
  return h < 0 ? `${Math.abs(h)}h overdue` : `${h}h left`;
}