import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  Search,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Trash2,
  UserCheck,
  ChevronDown,
  ArrowRight,
  Shield,
  Layers,
} from "lucide-react";

import { useAuthStore } from "../../store/authStore";
import {
  getUsers,
  changeUserRole,
  changeUserTeam,
  deleteUser,
} from "../../api/userApi";
import { getTeams } from "../../api/teamApi";
import { ROLES, ROLE_ORDER } from "../../constants/roles";
import type { Role } from "../../constants/roles";
import type { TeamWithUsers, User } from "../../types/user";
import type { Team } from "../../types/team";
import ConfirmDialog from "../../components/common/ConfirmDialog";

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

const Users = () => {
  const currentUser = useAuthStore((state) => state.user);

  const [groups, setGroups] = useState<TeamWithUsers[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Promoting someone to Admin also silently relocates their team — that
  // side effect isn't obvious from a dropdown, so it goes through a
  // confirm step instead of firing immediately like other role changes.
  const [pendingAdminPromotion, setPendingAdminPromotion] = useState<User | null>(
    null
  );
  const [promoting, setPromoting] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isAdmin = currentUser?.role === ROLES.ADMIN;

  const load = async () => {
    setLoading(true);
    try {
      const [userGroups, teamList] = await Promise.all([getUsers(), getTeams()]);
      setGroups(userGroups);
      setTeams(teamList);
    } catch (err) {
      console.error(err);
      setError("Couldn't retrieve enterprise user directory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) void load();
    else setLoading(false);
  }, [isAdmin]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return groups;

    return groups
      .map((group) => ({
        ...group,
        Users: group.Users.filter(
          (user) =>
            user.Name?.toLowerCase().includes(needle) ||
            user.Email?.toLowerCase().includes(needle) ||
            user.Role?.toLowerCase().includes(needle)
        ),
      }))
      .filter((group) => group.Users.length > 0);
  }, [groups, query]);

  // The acting Admin's own team is never offered as a transfer target —
  // it's reserved for promotions, not a place to casually move people.
  const transferableTeams = useMemo(
    () => teams.filter((team) => team.Team_Id !== currentUser?.team_id),
    [teams, currentUser?.team_id]
  );

  const run = async (userId: string, action: () => Promise<unknown>, done: string) => {
    setBusyUserId(userId);
    setError("");
    setNotice("");

    try {
      await action();
      await load();
      setNotice(done);
    } catch (err) {
      console.error(err);
      setError("Action could not be completed. Please retry.");
    } finally {
      setBusyUserId("");
    }
  };

  const handleRoleChange = (user: User, newRole: string) => {
    if (newRole === ROLES.ADMIN) {
      setPendingAdminPromotion(user);
      return;
    }
    void run(
      user.User_Id,
      () => changeUserRole(user.User_Id, newRole as Role),
      `Updated ${user.Name}'s role to ${newRole}.`
    );
  };

  const confirmAdminPromotion = async () => {
    if (!pendingAdminPromotion) return;
    setPromoting(true);
    try {
      await changeUserRole(pendingAdminPromotion.User_Id, ROLES.ADMIN);
      await load();
      setNotice(`Granted Administrator privileges to ${pendingAdminPromotion.Name}.`);
    } catch (err) {
      console.error(err);
      setError("Could not complete Administrator elevation.");
    } finally {
      setPromoting(false);
      setPendingAdminPromotion(null);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteUser(pendingDelete.User_Id);
      await load();
      setNotice(`De-provisioned ${pendingDelete.Name}'s account.`);
    } catch (err) {
      console.error(err);
      setError("Could not delete the selected account.");
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface/70 px-6 py-20 text-center max-w-lg mx-auto mt-12 backdrop-blur-md">
        <div className="grid size-12 place-items-center rounded-2xl bg-danger/10 text-danger border border-danger/20">
          <ShieldAlert className="size-6" strokeWidth={1.8} />
        </div>
        <h1 className="mt-4 text-lg font-bold tracking-tight text-fg">
          Super-Admin Access Required
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">
          Global user provisioning and RBAC re-assignment require elevated administrator credentials.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-line bg-surface text-xs font-semibold text-fg hover:border-brand/40 transition-colors"
        >
          <span>Return to Command Center</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  const totalUsers = groups.reduce((sum, group) => sum + group.Users.length, 0);

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-brand/10 text-brand border border-brand/20">
              <Shield className="size-3" />
              Global Access Governance
            </span>
            <span className="font-mono text-[11px] text-fg-subtle">
              4-Tier Architecture
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-fg">
            User Directory & Roles
          </h1>
          <p className="mt-1 text-sm text-fg-muted max-w-xl">
            Assign security roles, govern access barriers, and manage cross-departmental team transfers.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-line bg-surface/60 backdrop-blur-sm text-xs font-medium text-fg-muted">
            <UserCheck className="size-3.5 text-brand" />
            <span><strong className="text-fg font-semibold">{totalUsers}</strong> Total Verified</span>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
              strokeWidth={1.8}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search user, email or role..."
              aria-label="Search users"
              className="h-10 w-full rounded-xl border border-line bg-surface pl-9.5 pr-3 text-xs text-fg placeholder:text-fg-subtle transition-all hover:border-line-strong focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand/20"
            />
          </div>
        </div>
      </header>

      {/* Notifications */}
      {(error || notice) && (
        <div
          role="status"
          className={[
            "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm backdrop-blur-sm",
            error
              ? "border-danger/30 bg-danger/10 text-danger"
              : "border-brand/30 bg-brand-soft text-brand",
          ].join(" ")}
        >
          {error ? (
            <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          ) : (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          )}
          <span className="flex-1 font-medium">{error || notice}</span>
          <button
            onClick={() => {
              setError("");
              setNotice("");
            }}
            className="font-semibold underline-offset-4 hover:underline text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Team Groups */}
      {loading ? (
        <div className="flex flex-col gap-5">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl border border-line bg-surface/40"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface/60 px-6 py-16 text-center backdrop-blur-md">
          <p className="text-sm font-semibold text-fg">No matching users</p>
          <p className="text-xs text-fg-muted mt-1">
            No active users correspond to "{query}". Try clearing the search filter.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {filtered.map((group) => (
            <section
              key={group.Team_Id}
              className="rounded-2xl border border-line/80 bg-surface/80 shadow-sm backdrop-blur-md overflow-hidden transition-all"
            >
              <header className="flex items-center justify-between border-b border-line/60 px-6 py-4 bg-surface-2/30">
                <div className="flex items-center gap-3">
                  <div className="grid size-8 place-items-center rounded-lg bg-brand/10 border border-brand/20 text-brand">
                    <Layers className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold tracking-tight text-fg">
                      {group.Team_Name}
                    </h2>
                    <p className="font-mono text-[10px] text-fg-subtle uppercase">
                      ID: {group.Team_Id}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-surface-2 border border-line text-fg-muted">
                  <span className="size-1.5 rounded-full bg-brand" />
                  {group.Users.length} {group.Users.length === 1 ? "user" : "users"}
                </span>
              </header>

              <ul className="divide-y divide-line/60">
                {group.Users.map((user) => {
                  const isSelf = user.User_Id === currentUser?.user_id;
                  const busy = busyUserId === user.User_Id;

                  return (
                    <li
                      key={user.User_Id}
                      className="flex flex-wrap items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-surface-2/30"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 border border-line font-mono text-sm font-bold text-brand shadow-sm">
                          {user.Name?.[0]?.toUpperCase() ?? "?"}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-fg">
                              {user.Name}
                            </p>
                            {isSelf && (
                              <span className="rounded-md bg-brand/10 border border-brand/20 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-brand">
                                You
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-fg-muted font-mono mt-0.5">
                            {user.Email}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {busy && (
                          <Loader2 className="size-4 animate-spin text-brand" />
                        )}

                        {/* Role Selector */}
                        <div className="relative">
                          <select
                            value={user.Role}
                            disabled={isSelf || busy}
                            aria-label={`Role for ${user.Name}`}
                            onChange={(e) => handleRoleChange(user, e.target.value)}
                            className={`h-9 rounded-xl border px-3 pr-8 text-xs font-semibold transition-all focus:outline-none focus:ring-1 focus:ring-brand/30 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-surface cursor-pointer ${getRoleBadge(
                              user.Role
                            )}`}
                          >
                            {ROLE_ORDER.map((role) => (
                              <option key={role} value={role} className="bg-surface text-fg font-sans">
                                {role}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3 text-fg-subtle" />
                        </div>

                        {/* Team Transfer Selector */}
                        <div className="relative">
                          <select
                            value={group.Team_Id}
                            disabled={isSelf || busy}
                            aria-label={`Team for ${user.Name}`}
                            onChange={(e) =>
                              void run(
                                user.User_Id,
                                () => changeUserTeam(user.User_Id, e.target.value),
                                `Transferred ${user.Name} to new team.`
                              )
                            }
                            className="h-9 rounded-xl border border-line bg-surface/80 px-3 pr-8 text-xs font-medium text-fg transition-all hover:border-line-strong focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50 appearance-none cursor-pointer"
                          >
                            {!transferableTeams.some((t) => t.Team_Id === group.Team_Id) && (
                              <option value={group.Team_Id} className="bg-surface text-fg">
                                {group.Team_Name} (Current)
                              </option>
                            )}
                            {transferableTeams.map((team) => (
                              <option key={team.Team_Id} value={team.Team_Id} className="bg-surface text-fg">
                                {team.Team_Name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3 text-fg-subtle" />
                        </div>

                        {/* De-provision Button */}
                        <button
                          onClick={() => setPendingDelete(user)}
                          disabled={isSelf || busy}
                          aria-label={`Delete ${user.Name}`}
                          title="De-provision user account"
                          className="grid size-9 shrink-0 place-items-center rounded-xl border border-transparent text-fg-subtle transition-all hover:border-danger/30 hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="size-4" strokeWidth={1.8} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      {/* Admin Promotion Modal */}
      <ConfirmDialog
        open={Boolean(pendingAdminPromotion)}
        title="Elevate to Global Administrator?"
        description={`${
          pendingAdminPromotion?.Name ?? "This user"
        } will be granted full administrative authority across all teams, document partitions, and audit logs. They will automatically be affiliated with the Administrative Council.`}
        confirmLabel="Elevate Privileges"
        loading={promoting}
        onConfirm={confirmAdminPromotion}
        onCancel={() => setPendingAdminPromotion(null)}
      />

      {/* User Deletion Modal */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="De-provision User Account?"
        description={`This will permanently revoke ${
          pendingDelete?.Name ?? "this user"
        }'s access and purge their private index vectors. Documents previously shared with their department partition will remain preserved.`}
        confirmLabel="De-provision User"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};

export default Users;
