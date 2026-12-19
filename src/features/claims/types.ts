export type Status = "new" | "investigating" | "awaiting_docs" | "approved" | "escalated";
export type Severity = "low" | "medium" | "high";
export type ClaimType = "Auto" | "Property" | "Health" | "Liability";

export interface Claim {
  id: string;
  policyHolder: string;
  type: ClaimType;
  amount: number;
  status: Status;
  severity: Severity;
  assignee: string | null;
  slaDueAt: string; 
  filedAt: string;
  notes: string[];
}

export type ClaimPatch = Partial<Pick<Claim, "status" | "assignee">> & { id: string };