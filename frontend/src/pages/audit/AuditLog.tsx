import { useEffect, useMemo, useState } from "react";
import {
  ScrollText,
  Upload,
  Trash2,
  UserCog,
  Users2,
  FolderPlus,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Activity,
  ArrowRight,
  Clock,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { getAuditLog } from "../../api/auditApi";
import type { AuditAction, AuditEntry } from "../../types/audit";
import { formatRelative, formatAbsolute } from "../../utils/date";

const PAGE_SIZE = 50;

const ACTION_META: Record<
  string,
  { label: string; icon: LucideIcon; tone: string; badge: string }
> = {
  "document.upload": {
    label: "Indexed Document",
    icon: Upload,
    tone: "text-brand bg-brand/10 border-brand/20",
    badge: "border-brand/30 bg-brand-soft text-brand",
  },
  "document.delete": {
    label: "Purged Document",
    icon: Trash2,
    tone: "text-danger bg-danger/10 border-danger/20",
    badge: "border-danger/30 bg-danger/10 text-danger",
  },
  "user.role_change": {
    label: "Reassigned Role",
    icon: UserCog,
    tone: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    badge: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
  },
  "user.team_change": {
    label: "Transferred Department",
    icon: Users2,
    tone: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    badge: "border-purple-500/30 bg-purple-500/10 text-purple-400",
  },
  "team.create": {
    label: "Provisioned Team Space",
    icon: FolderPlus,
    tone: "text-brand bg-brand/10 border-brand/20",
    badge: "border-brand/30 bg-brand-soft text-brand",
  },
};

const FILTERS: { label: string; value: AuditAction | "ALL" }[] = [
  { label: "All Activity", value: "ALL" },
  { label: "Uploads", value: "document.upload" },
  { label: "Deletes", value: "document.delete" },
  { label: "Role Changes", value: "user.role_change" },
  { label: "Team Moves", value: "user.team_change" },
  { label: "Teams Created", value: "team.create" },
];

/** Turns Before/After into structured before/after diff or description */
const getDiffData = (entry: AuditEntry): { isDiff: boolean; before?: string; after?: string; description?: string } => {
  const before = entry.Before as Record<string, string>;
  const after = entry.After as Record<string, string>;

  switch (entry.Action) {
    case "document.upload":
      return { isDiff: false, description: `into ${after.Access_Level?.toLowerCase() ?? "unknown"} partition` };
    case "document.delete":
      return { isDiff: false, description: `(purged from ${before.Access_Level?.toLowerCase() ?? "unknown"} partition)` };
    case "user.role_change":
      return { isDiff: true, before: before.Role ?? "?", after: after.Role ?? "?" };
    case "user.team_change":
      return { isDiff: true, before: before.Team_Id ?? "?", after: after.Team_Id ?? "?" };
    case "team.create":
      return { isDiff: false, description: "new partitioned knowledge cluster" };
    default:
      return { isDiff: false };
  }
};

const AuditLog = () => {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [filter, setFilter] = useState<AuditAction | "ALL">("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    getAuditLog({ action: filter, limit: PAGE_SIZE, skip })
      .then((data) => {
        setEntries(data.entries);
        setTotal(data.total);
      })
      .catch((err) => {
        console.error(err);
        setError("Couldn't retrieve enterprise audit ledger.");
      })
      .finally(() => setLoading(false));
  }, [filter, skip]);

  const handleFilterChange = (value: AuditAction | "ALL") => {
    setFilter(value);
    setSkip(0);
  };

  const page = Math.floor(skip / PAGE_SIZE) + 1;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const grouped = useMemo(() => {
    const groups: { label: string; items: AuditEntry[] }[] = [];

    for (const entry of entries) {
      const label = new Date(entry.Created_At).toLocaleDateString(undefined, {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      const current = groups[groups.length - 1];
      if (current?.label === label) current.items.push(entry);
      else groups.push({ label, items: [entry] });
    }

    return groups;
  }, [entries]);

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      {/* Header Banner */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-brand/10 text-brand border border-brand/20">
              <ShieldCheck className="size-3" />
              Forensic Audit Trail
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-fg-subtle">
              <span className="size-1.5 rounded-full bg-brand animate-pulse" />
              Append-Only Ledger
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-fg">
            Security & Governance Ledger
          </h1>
          <p className="mt-1 text-sm text-fg-muted max-w-xl">
            Immutable timeline of document indexing, identity elevations, and departmental partitions.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-line bg-surface/60 backdrop-blur-sm text-xs font-medium text-fg-muted">
          <Activity className="size-3.5 text-brand" />
          <span><strong className="text-fg font-semibold">{total}</strong> Recorded Events</span>
        </div>
      </header>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger backdrop-blur-sm"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          <span className="flex-1 font-medium">{error}</span>
          <button
            onClick={() => setError("")}
            className="font-semibold underline-offset-4 hover:underline text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Tabs Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-surface/70 p-1.5 backdrop-blur-md">
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              onClick={() => handleFilterChange(f.value)}
              aria-pressed={active}
              className={[
                "rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer",
                active
                  ? "bg-brand text-black shadow-md shadow-brand/20"
                  : "text-fg-muted hover:text-fg hover:bg-surface-2/60",
              ].join(" ")}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Timeline Stream */}
      <div className="rounded-2xl border border-line/80 bg-surface/80 shadow-sm backdrop-blur-md overflow-hidden">
        {loading ? (
          <div className="flex flex-col gap-3 p-6">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl bg-surface-2/60"
              />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
            <div className="grid size-12 place-items-center rounded-2xl bg-surface-2 text-fg-subtle mb-3">
              <ScrollText className="size-6" strokeWidth={1.8} />
            </div>
            <p className="text-sm font-semibold text-fg">No matching audit events</p>
            <p className="mt-1 text-xs text-fg-muted max-w-sm">
              {filter === "ALL"
                ? "Document operations, access tier changes, and provisioning events will be logged here."
                : "No forensic events found for this filter category."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line/60">
            {grouped.map((group) => (
              <div key={group.label} className="py-2">
                <div className="sticky top-0 z-10 flex items-center gap-2 px-6 py-2.5 bg-surface/95 backdrop-blur-md border-b border-line/40">
                  <Clock className="size-3 text-brand" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-fg-subtle">
                    {group.label}
                  </span>
                </div>

                <ul className="divide-y divide-line/40">
                  {group.items.map((entry) => {
                    const meta = ACTION_META[entry.Action] ?? {
                      label: entry.Action,
                      icon: ScrollText,
                      tone: "text-fg-muted bg-surface-2 border-line",
                      badge: "border-line bg-surface-2 text-fg-muted",
                    };
                    const Icon = meta.icon;
                    const diff = getDiffData(entry);

                    return (
                      <li
                        key={entry.Audit_Id}
                        className="group flex flex-wrap sm:flex-nowrap items-start justify-between gap-4 px-6 py-4 transition-colors hover:bg-surface-2/30"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div
                            className={`grid size-9 shrink-0 place-items-center rounded-xl border mt-0.5 shadow-sm transition-transform duration-200 group-hover:scale-105 ${meta.tone}`}
                          >
                            <Icon className="size-4" strokeWidth={1.8} />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                              <span className="font-bold text-fg">
                                {entry.Actor_Name}
                              </span>
                              <span className="text-xs text-fg-muted">
                                {meta.label.toLowerCase()}
                              </span>
                              <span className="font-semibold text-fg font-mono text-xs px-2 py-0.5 rounded-md bg-surface-2 border border-line">
                                {entry.Target_Label || entry.Target_Id}
                              </span>
                            </div>

                            {/* Diff Display or Details */}
                            {diff.isDiff ? (
                              <div className="mt-2 flex items-center gap-2 text-xs">
                                <span className="px-2 py-0.5 rounded-md border border-line bg-surface-2 font-mono text-[11px] text-fg-muted line-through">
                                  {diff.before}
                                </span>
                                <ArrowRight className="size-3 text-brand" />
                                <span className="px-2 py-0.5 rounded-md border border-brand/30 bg-brand/10 font-mono text-[11px] font-bold text-brand">
                                  {diff.after}
                                </span>
                              </div>
                            ) : diff.description ? (
                              <p className="mt-1 text-xs text-fg-muted">
                                {diff.description}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 shrink-0 self-end sm:self-auto font-mono text-[11px]">
                          <span
                            title={formatAbsolute(entry.Created_At)}
                            className="text-fg-subtle hover:text-fg transition-colors"
                          >
                            {formatRelative(entry.Created_At)}
                          </span>
                          <span className="text-[10px] text-fg-subtle/70">
                            {new Date(entry.Created_At).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Footer */}
        {pageCount > 1 && (
          <footer className="flex items-center justify-between border-t border-line/60 px-6 py-4 bg-surface-2/30">
            <span className="font-mono text-xs text-fg-muted">
              Page <strong className="text-fg font-semibold">{page}</strong> of{" "}
              <strong className="text-fg font-semibold">{pageCount}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSkip(Math.max(0, skip - PAGE_SIZE))}
                disabled={skip === 0}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-line bg-surface text-xs font-semibold text-fg transition-all hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" />
                <span>Prev</span>
              </button>

              <button
                onClick={() => setSkip(skip + PAGE_SIZE)}
                disabled={skip + PAGE_SIZE >= total}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-line bg-surface text-xs font-semibold text-fg transition-all hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};

export default AuditLog;
