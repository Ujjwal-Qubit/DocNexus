export type AuditAction =
  | "document.upload"
  | "document.delete"
  | "user.role_change"
  | "user.team_change"
  | "team.create";

export interface AuditEntry {
  Audit_Id: string;
  Actor_Id: string;
  Actor_Name: string;
  Action: AuditAction | string;
  Target_Type: string;
  Target_Id: string;
  Target_Label: string;
  Before: Record<string, unknown>;
  After: Record<string, unknown>;
  Created_At: string;
}

export interface AuditLogResponse {
  entries: AuditEntry[];
  total: number;
  limit: number;
  skip: number;
}
