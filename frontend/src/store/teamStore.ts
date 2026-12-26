import { create } from "zustand";

import { getTeams, createTeam } from "../api/teamApi";
import type { Team } from "../types/team";

interface TeamState {
  teams: Team[];
  loading: boolean;
  creating: boolean;
  error: string;

  fetch: () => Promise<void>;
  create: (teamName: string) => Promise<boolean>;
  dismissError: () => void;
}

export const useTeamStore = create<TeamState>((set, get) => ({
  teams: [],
  loading: false,
  creating: false,
  error: "",

  fetch: async () => {
    set({ loading: true, error: "" });
    try {
      set({ teams: await getTeams(), loading: false });
    } catch (err) {
      console.error(err);
      set({ loading: false, error: "Couldn't load teams." });
    }
  },

  create: async (teamName) => {
    set({ creating: true, error: "" });
    try {
      await createTeam(teamName.trim());
      await get().fetch();
      set({ creating: false });
      return true;
    } catch (err) {
      console.error(err);
      set({ creating: false, error: "Couldn't create that team." });
      return false;
    }
  },

  dismissError: () => set({ error: "" }),
}));
