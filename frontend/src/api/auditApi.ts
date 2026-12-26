import api from "./axios";
import type { AuditAction, AuditLogResponse } from "../types/audit";

export type AuditLogFilters = {
  action?: AuditAction | "ALL";
  targetType?: string | "ALL";
  limit?: number;
  skip?: number;
};

export const getAuditLog = async (
  filters: AuditLogFilters = {}
): Promise<AuditLogResponse> => {
  const params: Record<string, string | number> = {
    limit: filters.limit ?? 50,
    skip: filters.skip ?? 0,
  };

  if (filters.action && filters.action !== "ALL") params.action = filters.action;
  if (filters.targetType && filters.targetType !== "ALL") {
    params.target_type = filters.targetType;
  }

  const response = await api.get("/admin/audit-log/", { params });
  return response.data;
};
