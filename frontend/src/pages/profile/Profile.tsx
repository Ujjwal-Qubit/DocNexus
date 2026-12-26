import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Mail,
  Users2,
  KeyRound,
  LogOut,
  Moon,
  Sun,
  CheckCircle2,
} from "lucide-react";

import { useAuthStore } from "../../store/authStore";
import { useTheme } from "../../hooks/useTheme";
import { ROLES, hasAtLeast } from "../../constants/roles";
import type { Role } from "../../constants/roles";

const ROLE_PERMISSIONS: { name: string; minRole: Role; description: string }[] = [
  {
    name: "Private Document Storage",
    minRole: ROLES.MEMBER,
    description: "Upload and store confidential documents searchable only by you.",
  },
  {
    name: "Grounded Chat & Q&A",
    minRole: ROLES.MEMBER,
    description: "Query indexed corpus with real-time page-level citations.",
  },
  {
    name: "Knowledge Graph Traversal",
    minRole: ROLES.MEMBER,
    description: "Explore extracted entities and cross-document relational links.",
  },
  {
    name: "Team-Scope Document Publishing",
    minRole: ROLES.SENIOR_MEMBER,
    description: "Publish documents for collective search across your team unit.",
  },
  {
    name: "Public Workspace Publishing",
    minRole: ROLES.TEAM_LEADER,
    description: "Publish global documents searchable across the entire enterprise.",
  },
  {
    name: "Team Member Roster Management",
    minRole: ROLES.TEAM_LEADER,
    description: "Promote and manage roles for members assigned to your team.",
  },
  {
    name: "Full Workspace Administration",
    minRole: ROLES.ADMIN,
    description: "Workspace-wide team provisioning, role assignment, and cascading deletion.",
  },
  {
    name: "Forensic Audit Trail Inspection",
    minRole: ROLES.ADMIN,
    description: "Full immutable record of all uploads, deletions, role shifts, and teams.",
  },
];

const initialsOf = (name?: string) =>
  (name ?? "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useTheme();

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const expDate = user?.exp ? new Date(user.exp * 1000).toLocaleString() : "Active Session";

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto pb-12">
      {/* Page Header */}
      <header className="pb-3 border-b border-line/60">
        <span className="eyebrow">Account & Security</span>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-fg">
          User Profile
        </h1>
        <p className="mt-1 text-xs text-fg-muted">
          Your enterprise identity, role permission matrix, and session security status.
        </p>
      </header>

      {/* Identity Card */}
      <section className="p-6 rounded-2xl border border-line bg-surface shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="size-16 rounded-2xl bg-brand-soft border border-brand/20 flex items-center justify-center text-xl font-bold font-mono text-brand">
            {initialsOf(user?.name)}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight text-fg">
                {user?.name ?? "Enterprise Operator"}
              </h2>
              <span className="text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-full bg-brand-soft text-brand border border-brand/20">
                {user?.role ?? "Member"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-fg-muted font-mono">
              <Mail className="size-3.5" />
              <span>{user?.email ?? "—"}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-fg-subtle font-mono">
              <Users2 className="size-3.5" />
              <span>Team: {user?.team_id || "Unassigned"}</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-xl border border-line text-xs font-semibold text-danger hover:bg-danger-soft hover:border-danger/30 transition-all cursor-pointer"
        >
          <LogOut className="size-3.5" />
          <span>Sign Out</span>
        </button>
      </section>

      {/* Role Capabilities Checklist */}
      <section className="p-6 rounded-2xl border border-line bg-surface shadow-sm space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-brand" />
            <h3 className="text-sm font-bold tracking-tight text-fg">
              Role Permission Matrix ({user?.role ?? "Member"})
            </h3>
          </div>
          <p className="text-xs text-fg-muted mt-1">
            Permissions are enforced server-side by the JWT claims engine on every API request.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {ROLE_PERMISSIONS.map((perm) => {
            const hasPermission = hasAtLeast(user?.role, perm.minRole);
            return (
              <div
                key={perm.name}
                className={`p-3 rounded-xl border transition-all ${hasPermission
                    ? "border-brand/25 bg-brand-soft/10 text-fg"
                    : "border-line bg-surface-2/40 text-fg-subtle opacity-60"
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{perm.name}</span>
                  {hasPermission ? (
                    <CheckCircle2 className="size-3.5 text-brand" />
                  ) : (
                    <span className="text-[9px] font-mono uppercase bg-surface-2 px-1.5 py-0.2 rounded border border-line text-fg-subtle">
                      {perm.minRole}+
                    </span>
                  )}
                </div>
                <p className="text-[11px] mt-1 text-fg-muted leading-relaxed">
                  {perm.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Security & System Protocols */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl border border-line bg-surface shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-brand" />
            <h4 className="text-xs font-bold text-fg">Session Security</h4>
          </div>
          <div className="space-y-2 text-xs font-mono text-fg-muted">
            <div className="flex justify-between pb-1.5 border-b border-line/60">
              <span>Token Expires:</span>
              <span className="text-fg">{expDate}</span>
            </div>
            <div className="flex justify-between pb-1.5 border-b border-line/60">
              <span>Encryption:</span>
              <span className="text-fg">AES-256-GCM / RS256</span>
            </div>
            <div className="flex justify-between">
              <span>User ID:</span>
              <span className="text-fg truncate max-w-[160px]">{user?.user_id ?? "—"}</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-line bg-surface shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              {theme === "dark" ? <Moon className="size-4 text-brand" /> : <Sun className="size-4 text-brand" />}
              <h4 className="text-xs font-bold text-fg">Appearance Preference</h4>
            </div>
            <p className="text-xs text-fg-muted mt-1">
              Active mode: <span className="font-semibold text-fg capitalize">{theme} Mode</span>
            </p>
          </div>

          <button
            onClick={toggleTheme}
            className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-xl border border-line bg-surface-2 text-xs font-semibold text-fg hover:bg-surface-2/80 transition-all cursor-pointer"
          >
            {theme === "dark" ? <Sun className="size-3.5 text-amber-400" /> : <Moon className="size-3.5" />}
            <span>Switch to {theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>
        </div>
      </section>
    </div>
  );
};

export default Profile;