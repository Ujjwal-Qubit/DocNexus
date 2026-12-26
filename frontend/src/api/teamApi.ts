import api from "./axios";
import type { Team } from "../types/team";

export const getTeams = async (): Promise<Team[]> => {
  const response = await api.get("/teams/");
  return response.data;
};

export const createTeam = async (teamName: string) => {
  const response = await api.post("/teams/", { team_name: teamName });
  return response.data;
};

export type DeletionSummary = {
  Team_Id: string;
  Team_Name: string;
  Member_Count: number;
  Document_Count: number;
};

export const getDeletionSummary = async (
  teamId: string
): Promise<DeletionSummary> => {
  const response = await api.get(`/teams/${teamId}/deletion-summary`);
  return response.data;
};

export const deleteTeam = async (teamId: string) => {
  const response = await api.delete(`/teams/${teamId}`);
  return response.data;
};
