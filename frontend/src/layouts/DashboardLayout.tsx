import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Moon, Sun, Search } from "lucide-react";

import Sidebar from "./Sidebar";
import { useTheme } from "../hooks/useTheme";

const getBreadcrumb = (pathname: string) => {
  if (pathname === "/dashboard") return { section: "Workspace", title: "Executive Overview" };
  if (pathname === "/documents") return { section: "Workspace", title: "Document Repository" };
  if (pathname.startsWith("/chat")) return { section: "Workspace", title: "Grounded Chat" };
  if (pathname.startsWith("/graph")) return { section: "Workspace", title: "Knowledge Graph" };
  if (pathname.startsWith("/teams")) return { section: "Governance", title: "Teams Management" };
  if (pathname === "/users") return { section: "Governance", title: "User Directory & RBAC" };
  if (pathname === "/audit-log") return { section: "Governance", title: "Forensic Audit Trail" };
  if (pathname === "/profile") return { section: "Account", title: "Profile & Security" };

  const segment = pathname.split("/").filter(Boolean)[0] ?? "";
  return { section: "Workspace", title: segment.charAt(0).toUpperCase() + segment.slice(1) };
};

const DashboardLayout = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isFullBleed = /^\/chat\/.+/.test(pathname) || pathname.startsWith("/graph");
  const breadcrumb = getBreadcrumb(pathname);

  // Close drawer on route navigation
  useEffect(() => setDrawerOpen(false), [pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-canvas text-fg transition-colors duration-300">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          />
          <div className="absolute inset-y-0 left-0 shadow-2xl animate-in slide-in-from-left duration-200">
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Workspace Frame */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Header Command Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-surface/90 backdrop-blur-md px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen((open) => !open)}
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              className="grid size-9 place-items-center rounded-xl text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg lg:hidden cursor-pointer"
            >
              {drawerOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>

            {/* Breadcrumb Hierarchy */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-mono text-fg-subtle text-[11px] uppercase tracking-wider hidden sm:inline">
                {breadcrumb.section}
              </span>
              <span className="text-fg-subtle hidden sm:inline">/</span>
              <h1 className="font-bold text-sm sm:text-base tracking-tight text-fg truncate">
                {breadcrumb.title}
              </h1>
            </div>
          </div>

          {/* Quick Actions & Utilities */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Ask / Search Pill */}
            {!isFullBleed && (
              <button
                onClick={() => navigate("/chat/new")}
                className="hidden md:flex items-center gap-2 h-9 px-3.5 rounded-xl border border-line bg-surface-2/60 text-xs text-fg-muted hover:text-fg hover:border-brand/40 transition-all cursor-pointer"
              >
                <Search className="size-3.5 text-fg-subtle" />
                <span>Ask documents…</span>
                <kbd className="hidden lg:inline-block font-mono text-[10px] bg-surface px-1.5 py-0.5 rounded border border-line text-fg-subtle">
                  ⌘K
                </kbd>
              </button>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              className="grid size-9 place-items-center rounded-xl border border-line bg-surface/80 text-fg-muted transition-all hover:bg-surface-2 hover:text-fg hover:border-line-strong active:scale-95 cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="size-4 text-amber-400" strokeWidth={2} />
              ) : (
                <Moon className="size-4 text-slate-700" strokeWidth={2} />
              )}
            </button>
          </div>
        </header>

        {/* Workspace Main Area */}
        <main
          className={
            isFullBleed
              ? "min-h-0 flex-1 overflow-hidden"
              : "min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8"
          }
        >
          {isFullBleed ? (
            <Outlet />
          ) : (
            <div className="mx-auto w-full max-w-6xl">
              <Outlet />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
