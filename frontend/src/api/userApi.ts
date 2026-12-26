import api from "./axios";
import type { Role } from "../constants/roles";
import type { TeamWithUsers } from "../types/user";

/**
 * Admin gets every team grouped (TeamWithUsers[]); Team Leader gets a flat
 * array scoped to their own team. Same endpoint, different shape by role —
 * callers should check `Array.isArray(x[0]?.Users)` or just use the role
 * they already know client-side to decide how to read the result.
 */
export const getUsers = async (): Promise<TeamWithUsers[]> => {
  const response = await api.get("/auth/users");
  return response.data;
};

export const changeUserTeam = async (userId: string, teamId: string) => {
  const response = await api.patch(`/auth/users/${userId}/team`, {
    team_id: teamId,
  });
  return response.data;
};

export const changeUserRole = async (userId: string, role: Role) => {
  const response = await api.patch(`/auth/users/${userId}/role`, {
    new_role: role,
  });
  return response.data;
};

export const deleteUser = async (userId: string) => {
  const response = await api.delete(`/auth/users/${userId}`);
  return response.data;
};
