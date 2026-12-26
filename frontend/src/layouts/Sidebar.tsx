import { NavLink, useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  MessagesSquare,
  Network,
  Users2,
  UserCog,
  ScrollText,
  LogOut,
  ChevronRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useAuthStore } from "../store/authStore";
import { ROLES, hasAtLeast } from "../constants/roles";
import type { Role } from "../constants/roles";

type NavItem = {
  name: string;
  path: string;
  icon: LucideIcon;
  minRole?: Role;
  badge?: string;
};

const WORKSPACE_NAV: NavItem[] = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Documents", path: "/documents", icon: FileText },
  { name: "Grounded Chat", path: "/chat", icon: MessagesSquare },
  { name: "Knowledge Graph", path: "/graph", icon: Network },
];

const GOVERNANCE_NAV: NavItem[] = [
  {
    name: "Teams",
    path: "/teams",
    icon: Users2,
    minRole: ROLES.TEAM_LEADER,
  },
  {
    name: "User Directory",
    path: "/users",
    icon: UserCog,
    minRole: ROLES.ADMIN,
  },
  {
    name: "Audit Trail",
    path: "/audit-log",
    icon: ScrollText,
    minRole: ROLES.ADMIN,
  },
];

const initialsOf = (name?: string) =>
  (name ?? "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const roleBadgeColor = (role?: string) => {
  switch (role) {
    case "Admin":
      return "bg-amber-500/15 text-amber-500 border-amber-500/20";
    case "Team Leader":
      return "bg-brand/15 text-brand border-brand/20";
    case "Senior Member":
      return "bg-blue-500/15 text-blue-400 border-blue-500/20";
    default:
      return "bg-surface-2 text-fg-subtle border-line";
  }
};

type SidebarProps = {
  onNavigate?: () => void;
};

const Sidebar = ({ onNavigate }: SidebarProps) => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const visibleGovItems = GOVERNANCE_NAV.filter(
    (item) => !item.minRole || hasAtLeast(user?.role, item.minRole)
  );

  return (
    <aside className="flex h-full w-64 flex-col border-r border-line bg-surface select-none">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="group flex items-center gap-2.5 transition-transform active:scale-95"
        >
          <div className="relative size-8 rounded-xl bg-gradient-to-br from-brand to-[#047857] p-0.5 shadow-md shadow-brand/20 transition-all group-hover:scale-105">
            <div className="size-full rounded-[10px] bg-surface/20 backdrop-blur-sm flex items-center justify-center text-brand-fg">
              <svg
                className="size-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-[15px] font-bold tracking-tight text-fg leading-none">
              DocNexus
            </span>
            <span className="text-[10px] font-mono text-fg-subtle tracking-normal">
              Enterprise Vault
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {/* Workspace Core */}
        <div>
          <p className="eyebrow px-3 pb-2 text-[10px] text-fg-subtle tracking-wider font-semibold">
            Knowledge Core
          </p>
          <ul className="flex flex-col gap-1">
            {WORKSPACE_NAV.map(({ name, path, icon: Icon, badge }) => (
              <li key={path}>
                <NavLink
                  to={path}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    [
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-200",
                      isActive
                        ? "bg-brand-soft text-brand shadow-sm font-semibold"
                        : "text-fg-muted hover:bg-surface-2 hover:text-fg",
                    ].join(" ")
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-brand" />
                      )}
                      <Icon
                        className={[
                          "size-4 shrink-0 transition-colors",
                          isActive ? "text-brand" : "text-fg-subtle group-hover:text-fg",
                        ].join(" ")}
                        strokeWidth={isActive ? 2 : 1.75}
                      />
                      <span className="flex-1 truncate">{name}</span>
                      {badge && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-surface-2 text-fg-subtle">
                          {badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {/* Administration & Governance */}
        {visibleGovItems.length > 0 && (
          <div>
            <p className="eyebrow px-3 pb-2 text-[10px] text-fg-subtle tracking-wider font-semibold">
              Governance
            </p>
            <ul className="flex flex-col gap-1">
              {visibleGovItems.map(({ name, path, icon: Icon }) => (
                <li key={path}>
                  <NavLink
                    to={path}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      [
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-200",
                        isActive
                          ? "bg-brand-soft text-brand shadow-sm font-semibold"
                          : "text-fg-muted hover:bg-surface-2 hover:text-fg",
                      ].join(" ")
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-brand" />
                        )}
                        <Icon
                          className={[
                            "size-4 shrink-0 transition-colors",
                            isActive ? "text-brand" : "text-fg-subtle group-hover:text-fg",
                          ].join(" ")}
                          strokeWidth={isActive ? 2 : 1.75}
                        />
                        <span className="flex-1 truncate">{name}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      {/* Account & Profile Tray */}
      <div className="shrink-0 border-t border-line p-3 space-y-1.5">
        <Link
          to="/profile"
          onClick={onNavigate}
          className="group flex items-center gap-2.5 p-2 rounded-xl border border-transparent hover:border-line hover:bg-surface-2 transition-all cursor-pointer"
        >
          <div className="relative size-8 shrink-0 rounded-xl bg-surface-2 border border-line flex items-center justify-center text-xs font-bold text-fg font-mono">
            {initialsOf(user?.name)}
            <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-emerald-500 ring-2 ring-surface" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-fg group-hover:text-brand transition-colors">
              {user?.name ?? "Signed In User"}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`inline-block text-[9px] font-mono uppercase font-semibold px-1.5 py-0.2 rounded border ${roleBadgeColor(
                  user?.role
                )}`}
              >
                {user?.role ?? "Member"}
              </span>
            </div>
          </div>

          <ChevronRight className="size-3.5 text-fg-subtle group-hover:text-fg group-hover:translate-x-0.5 transition-all" />
        </Link>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-fg-subtle transition-colors hover:bg-danger-soft hover:text-danger cursor-pointer"
        >
          <LogOut className="size-3.5" strokeWidth={1.75} />
          <span>Sign out of workspace</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
