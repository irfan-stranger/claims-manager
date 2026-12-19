import seed from "../data/claims.json";
import type { Claim, ClaimPatch } from "../features/claims/types";

const HOUR = 36e5;
let db: Claim[] = seed.map(({ hoursUntilSla, hoursSinceFiled, ...c }: any) => ({
  ...c,
  slaDueAt: new Date(Date.now() + hoursUntilSla * HOUR).toISOString(),
  filedAt: new Date(Date.now() - hoursSinceFiled * HOUR).toISOString(),
}));

export const simulate = { failList: false, failUpdate: false };
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function listClaims(): Promise<Claim[]> {
  await delay(700);
  if (simulate.failList) throw new Error("Could not load claims.");
  return structuredClone(db);
}

export async function updateClaim(patch: ClaimPatch): Promise<Claim> {
  await delay(500);
  if (simulate.failUpdate) throw new Error("Update failed. Please try again.");
  db = db.map((c) => (c.id === patch.id ? { ...c, ...patch } : c));
  return structuredClone(db.find((c) => c.id === patch.id)!);
}