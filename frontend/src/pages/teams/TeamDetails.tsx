import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Users2,
  Shield,
  ShieldCheck,
  Search,
  Sparkles,
  Award,
} from "lucide-react";

import { useAuthStore } from "../../store/authStore";
import { useTeamStore } from "../../store/teamStore";
import { getUsers } from "../../api/userApi";
import { ROLES, ROLE_ORDER } from "../../constants/roles";
import type { User } from "../../types/user";

const getRoleBadge = (role: string) => {
  switch (role) {
    case ROLES.ADMIN:
      return "border-purple-500/30 bg-purple-500/10 text-purple-400";
    case ROLES.TEAM_LEADER:
      return "border-brand/30 bg-brand-soft text-brand";
    case ROLES.SENIOR_MEMBER:
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-400";
    default:
      return "border-line bg-surface-2 text-fg-muted";
  }
};

const TeamDetails = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const role = useAuthStore((state) => state.user?.role);
  const { teams, loading, fetch } = useTeamStore();

  const [members, setMembers] = useState<User[] | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (teams.length === 0) void fetch();
  }, [teams.length, fetch]);

  // Only admins can read the full user directory, so only they get real names.
  useEffect(() => {
    if (role !== ROLES.ADMIN || !teamId) return;

    getUsers()
      .then((groups) => {
        const group = groups.find((g) => g.Team_Id === teamId);
        setMembers(group?.Users ?? []);
      })
      .catch((err) => console.error(err));
  }, [role, teamId]);

  const team = teams.find((t) => t.Team_Id === teamId);

  const roleCounts = useMemo(() => {
    const source =
      members?.map((m) => m.Role) ?? team?.Members?.map((m) => m.Role) ?? [];

    return ROLE_ORDER.map((r) => ({
      role: r,
      count: source.filter((value) => value === r).length,
    })).filter((entry) => entry.count > 0);
  }, [members, team]);

  const filteredMembers = useMemo(() => {
    if (!members) return [];
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.Name?.toLowerCase().includes(q) ||
        m.Email?.toLowerCase().includes(q) ||
        m.Role?.toLowerCase().includes(q)
    );
  }, [members, query]);

  if (loading && !team) {
    return (
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <div className="h-10 w-32 animate-pulse rounded-xl bg-surface-2" />
        <div className="h-44 animate-pulse rounded-2xl bg-surface-2" />
        <div className="h-64 animate-pulse rounded-2xl bg-surface-2" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface/70 px-6 py-20 text-center max-w-lg mx-auto mt-12 backdrop-blur-md">
        <div className="grid size-12 place-items-center rounded-2xl bg-surface-2 text-fg-subtle">
          <Users2 className="size-6" strokeWidth={1.8} />
        </div>
        <p className="mt-4 text-base font-semibold text-fg">Team Not Found</p>
        <p className="mt-1 text-xs text-fg-muted">
          The requested team space does not exist or may have been de-provisioned.
        </p>
        <Link
          to="/teams"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-line bg-surface text-xs font-semibold text-brand hover:border-brand/40 transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Return to Teams Directory</span>
        </Link>
      </div>
    );
  }

  const memberCount = members?.length ?? team.Members?.length ?? 0;

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      {/* Navigation & Header */}
      <div>
        <Link
          to="/teams"
          className="inline-flex items-center gap-2 text-xs font-semibold text-fg-muted transition-colors hover:text-brand mb-4 group"
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" strokeWidth={2.2} />
          <span>Back to All Teams</span>
        </Link>

        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line/80 bg-surface/80 p-6 shadow-sm backdrop-blur-md">
          <div className="flex items-start gap-4">
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand/10 border border-brand/20 text-brand shadow-inner">
              <Users2 className="size-7" strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-2xl font-extrabold tracking-tight text-fg">
                  {team.Team_Name}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand/10 text-brand border border-brand/20">
                  <span className="size-1.5 rounded-full bg-brand" />
                  Active Partition
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-fg-muted font-mono">
                <span>UUID: {team.Team_Id}</span>
                <span>•</span>
                <span className="font-sans font-medium text-fg">
                  {memberCount} active member{memberCount === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <span className="px-3 py-1.5 rounded-xl border border-line bg-surface-2/60 text-xs font-semibold text-fg-muted">
              Scope: Dedicated Knowledge Base
            </span>
          </div>
        </header>
      </div>

      {/* Role Distribution Bento Grid */}
      {roleCounts.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {roleCounts.map(({ role: r, count }) => {
            const isLead = r === ROLES.TEAM_LEADER;
            const isAdmin = r === ROLES.ADMIN;
            const isSenior = r === ROLES.SENIOR_MEMBER;

            return (
              <div
                key={r}
                className="flex items-center gap-3.5 rounded-2xl border border-line/80 bg-surface/60 p-4 shadow-sm backdrop-blur-md"
              >
                <div
                  className={`grid size-10 shrink-0 place-items-center rounded-xl border ${
                    isAdmin
                      ? "bg-purple-500/10 border-purple-500/20 text-purple-400"
                      : isLead
                      ? "bg-brand/10 border-brand/20 text-brand"
                      : isSenior
                      ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                      : "bg-surface-2 border-line text-fg-muted"
                  }`}
                >
                  {isAdmin ? (
                    <Shield className="size-5" />
                  ) : isLead ? (
                    <Sparkles className="size-5" />
                  ) : isSenior ? (
                    <Award className="size-5" />
                  ) : (
                    <ShieldCheck className="size-5" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-fg-muted truncate">{r}</p>
                  <p className="font-mono text-lg font-bold text-fg tabular-nums">
                    {count}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Member Roster Card */}
      <section className="rounded-2xl border border-line bg-surface/80 backdrop-blur-md shadow-sm overflow-hidden">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line/60 px-6 py-4 bg-surface-2/30">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-fg">
              Department Personnel
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              Verified identity roster with individual citation permissions.
            </p>
          </div>

          {members && members.length > 4 && (
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-fg-subtle"
                strokeWidth={2}
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter members..."
                className="h-8.5 w-full rounded-xl border border-line bg-surface pl-8.5 pr-3 text-xs text-fg placeholder:text-fg-subtle transition-all focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand/20"
              />
            </div>
          )}
        </header>

        {memberCount === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Users2 className="size-8 text-fg-subtle mb-3" />
            <p className="text-sm font-medium text-fg">Empty Department</p>
            <p className="text-xs text-fg-muted mt-1 max-w-xs">
              No users have currently affiliated with this team space.
            </p>
          </div>
        ) : members ? (
          <ul className="divide-y divide-line/60">
            {filteredMembers.map((member) => (
              <li
                key={member.User_Id}
                className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-surface-2/40"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 border border-line font-mono text-xs font-bold text-brand shadow-sm">
                    {member.Name?.[0]?.toUpperCase() ?? "?"}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-fg">
                      {member.Name}
                    </p>
                    <p className="truncate text-xs text-fg-muted font-mono mt-0.5">
                      {member.Email}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider font-mono ${getRoleBadge(
                    member.Role
                  )}`}
                >
                  {member.Role}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="divide-y divide-line/60">
            {team.Members.map((member) => (
              <li
                key={member.User_Id}
                className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-surface-2/40"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-fg-subtle">
                    <Users2 className="size-4" strokeWidth={1.75} />
                  </div>

                  <p className="min-w-0 truncate font-mono text-xs text-fg">
                    {member.User_Id}
                  </p>
                </div>

                <span
                  className={`shrink-0 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider font-mono ${getRoleBadge(
                    member.Role
                  )}`}
                >
                  {member.Role}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default TeamDetails;
