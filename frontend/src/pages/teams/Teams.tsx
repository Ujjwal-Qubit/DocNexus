import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Users2,
  Plus,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Trash2,
  Loader2,
  ShieldAlert,
} from "lucide-react";

import { useAuthStore } from "../../store/authStore";
import { useTeamStore } from "../../store/teamStore";
import { getUsers, changeUserRole } from "../../api/userApi";
import { getDeletionSummary, deleteTeam } from "../../api/teamApi";
import type { DeletionSummary } from "../../api/teamApi";
import { ROLES } from "../../constants/roles";
import type { Role } from "../../constants/roles";
import type { User } from "../../types/user";
import type { Team } from "../../types/team";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import ConfirmDialog from "../../components/common/ConfirmDialog";

/** Admins manage the whole workspace: create/browse/delete teams. */
const AdminTeamsView = () => {
  const { teams, loading, creating, error, fetch, create, dismissError } =
    useTeamStore();

  const [teamName, setTeamName] = useState("");

  const [pendingDelete, setPendingDelete] = useState<Team | null>(null);
  const [summary, setSummary] = useState<DeletionSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    void fetch();
  }, [fetch]);

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (!teamName.trim() || creating) return;
    const ok = await create(teamName);
    if (ok) setTeamName("");
  };

  const openDeleteConfirm = async (team: Team) => {
    setPendingDelete(team);
    setSummary(null);
    setDeleteError("");
    setSummaryLoading(true);

    try {
      setSummary(await getDeletionSummary(team.Team_Id));
    } catch (err) {
      console.error(err);
      setDeleteError("Couldn't load what this would delete. Try again.");
    } finally {
      setSummaryLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError("");

    try {
      await deleteTeam(pendingDelete.Team_Id);
      setPendingDelete(null);
      await fetch();
    } catch (err) {
      console.error(err);
      setDeleteError("This team couldn't be deleted.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="eyebrow">Teams</p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight">
          {teams.length} team{teams.length === 1 ? "" : "s"}
        </h1>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-[13px] text-danger"
        >
          <AlertCircle className="mt-px size-4 shrink-0" strokeWidth={2} />
          <span className="flex-1">{error}</span>
          <button
            onClick={dismissError}
            className="font-medium underline-offset-4 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <Input
            label="New team"
            placeholder="e.g. Platform Engineering"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
          />
        </div>

        <Button
          type="submit"
          loading={creating}
          disabled={!teamName.trim()}
          className="sm:mb-0"
        >
          <Plus className="size-4" strokeWidth={2} />
          Create team
        </Button>
      </form>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-line bg-surface-2"
            />
          ))}
        </div>
      ) : teams.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-line bg-surface px-5 py-16 text-center">
          <span className="grid size-10 place-items-center rounded-lg bg-surface-2 text-fg-subtle">
            <Users2 className="size-5" strokeWidth={1.75} />
          </span>
          <p className="mt-4 text-sm font-medium">No teams yet</p>
          <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-fg-muted">
            Create one above. People pick a team when they register.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => {
            const memberCount = team.Members?.length ?? 0;

              return (
                <div
                  key={team.Team_Id}
                  className="group relative flex flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong"
                >
                    <div className="flex items-start gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                        <Users2 className="size-4" strokeWidth={1.75} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {team.Team_Name}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-fg-subtle">
                          {team.Team_Id}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          void openDeleteConfirm(team);
                        }}
                        aria-label={`Delete ${team.Team_Name}`}
                        className="grid size-8 shrink-0 place-items-center rounded-lg text-fg-subtle opacity-0 transition-opacity hover:bg-danger-soft hover:text-danger group-hover:opacity-100"
                      >
                        <Trash2 className="size-4" strokeWidth={1.75} />
                      </button>

                      <ChevronRight
                        className="mt-2 size-4 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5"
                        strokeWidth={1.75}
                      />
                    </div>
                    <p className="mt-5 text-sm text-fg-muted">
                      <span className="font-semibold tabular-nums text-fg">
                        {memberCount}
                      </span>{" "}
                      member{memberCount === 1 ? "" : "s"}
                    </p>
                </div>
              );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Delete ${pendingDelete?.Team_Name ?? "this team"}?`}
        description={
          summaryLoading
            ? "Checking what this will remove…"
            : deleteError ||
              (summary
                ? `This permanently deletes ${summary.Member_Count} member account${
                    summary.Member_Count === 1 ? "" : "s"
                  } and ${summary.Document_Count} team document${
                    summary.Document_Count === 1 ? "" : "s"
                  }, including each member's private documents. This cannot be undone.`
                : "This action cannot be undone.")
        }
        confirmLabel="Delete team"
        loading={deleting || summaryLoading}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};

/** Team Leaders manage only their own team's members and roles. */
const TeamLeaderView = () => {
  const currentUser = useAuthStore((state) => state.user);

  const [members, setMembers] = useState<User[]>([]);
  const [teamName, setTeamName] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const result = await getUsers();
      // Team Leader gets a flat User[] from this endpoint, not grouped.
      setMembers(result as unknown as User[]);
      setTeamName(currentUser?.team_id ?? "");
    } catch (err) {
      console.error(err);
      setError("Couldn't load your team.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRoleChange = async (user: User, newRole: string) => {
    setBusyUserId(user.User_Id);
    setError("");
    setNotice("");

    try {
      await changeUserRole(user.User_Id, newRole as Role);
      await load();
      setNotice(`${user.Name} is now a ${newRole}.`);
    } catch (err) {
      console.error(err);
      setError("That change didn't go through.");
    } finally {
      setBusyUserId("");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="eyebrow">Your team</p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight">
          {teamName || "Team"}
        </h1>
        <p className="mt-1.5 text-[13px] text-fg-muted">
          Manage roles for people on your team.
        </p>
      </header>

      {(error || notice) && (
        <div
          role="status"
          className={[
            "flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-[13px]",
            error
              ? "border-danger/30 bg-danger-soft text-danger"
              : "border-brand/30 bg-brand-soft text-brand",
          ].join(" ")}
        >
          {error ? (
            <AlertCircle className="mt-px size-4 shrink-0" strokeWidth={2} />
          ) : (
            <CheckCircle2 className="mt-px size-4 shrink-0" strokeWidth={2} />
          )}
          <span className="flex-1">{error || notice}</span>
          <button
            onClick={() => {
              setError("");
              setNotice("");
            }}
            className="font-medium underline-offset-4 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <section className="rounded-xl border border-line bg-surface">
        {loading ? (
          <div className="flex flex-col gap-2 p-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-lg bg-surface-2"
              />
            ))}
          </div>
        ) : members.length === 0 ? (
          <p className="px-5 py-14 text-center text-[13px] text-fg-muted">
            Nobody's on your team yet.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {members.map((member) => {
              const isSelf = member.User_Id === currentUser?.user_id;
              const busy = busyUserId === member.User_Id;

              return (
                <li
                  key={member.User_Id}
                  className="flex flex-wrap items-center gap-3 px-5 py-3"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold text-fg-muted">
                    {member.Name?.[0]?.toUpperCase() ?? "?"}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate text-sm font-medium">
                      {member.Name}
                      {isSelf && (
                        <span className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] uppercase text-fg-subtle">
                          You
                        </span>
                      )}
                    </p>
                    <p className="truncate text-[13px] text-fg-subtle">
                      {member.Email}
                    </p>
                  </div>

                  {busy && (
                    <Loader2 className="size-4 animate-spin text-fg-subtle" />
                  )}

                  {/* Team Leaders can set any of the three team roles on
                      their own members, but never touch themselves. */}
                  <select
                    value={member.Role}
                    disabled={isSelf || busy}
                    aria-label={`Role for ${member.Name}`}
                    onChange={(e) => void handleRoleChange(member, e.target.value)}
                    className="h-9 rounded-lg border border-line bg-surface px-2 text-[13px] text-fg transition-colors hover:border-line-strong focus:border-brand disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {[ROLES.TEAM_LEADER, ROLES.SENIOR_MEMBER, ROLES.MEMBER].map(
                      (role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      )
                    )}
                  </select>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};

const Teams = () => {
  const role = useAuthStore((state) => state.user?.role);

  if (role === ROLES.ADMIN) return <AdminTeamsView />;
  if (role === ROLES.TEAM_LEADER) return <TeamLeaderView />;

  // Defensive fallback for direct URL access — nav already hides this
  // page for Member/Senior Member.
  return (
    <div className="flex flex-col items-center rounded-xl border border-line bg-surface px-5 py-16 text-center">
      <span className="grid size-10 place-items-center rounded-lg bg-surface-2 text-fg-subtle">
        <ShieldAlert className="size-5" strokeWidth={1.75} />
      </span>
      <h1 className="mt-4 text-base font-semibold tracking-tight">
        Not available
      </h1>
      <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-fg-muted">
        Team management is limited to team leaders and admins.
      </p>
    </div>
  );
};

export default Teams;
