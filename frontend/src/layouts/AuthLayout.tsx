import { Outlet, Link } from "react-router-dom";
import { Sun, Moon, ShieldCheck, Sparkles } from "lucide-react";
import { useTheme } from "../hooks/useTheme";

function AuthLayout() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="h-[100dvh] max-h-[100dvh] w-full bg-canvas text-fg relative flex flex-col justify-between overflow-hidden selection:bg-brand/20 selection:text-brand transition-colors duration-300">
      {/* Ambient background lighting and micro-grid */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 size-[450px] rounded-full bg-brand/10 dark:bg-brand/[0.08] blur-[120px]" />
        <div className="absolute top-1/2 -right-32 size-[400px] rounded-full bg-[#3b82f6]/5 dark:bg-[#3b82f6]/[0.04] blur-[140px]" />
        <div className="absolute -bottom-32 left-1/3 size-[500px] rounded-full bg-brand/5 dark:bg-brand/[0.05] blur-[160px]" />

        <div
          className="absolute inset-0 opacity-[0.25] dark:opacity-[0.16]"
          style={{
            backgroundImage: `radial-gradient(currentColor 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      {/* Floating Top Navigation Header (Compact zero-scroll header) */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 h-14 shrink-0 flex items-center justify-between">
        <Link
          to="/"
          className="group flex items-center gap-2.5 transition-transform active:scale-[0.98]"
        >
          {/* Custom Geometric Brand Mark */}
          <div className="relative size-8 rounded-xl bg-gradient-to-br from-brand to-[#047857] p-0.5 shadow-md shadow-brand/20 transition-all duration-300 group-hover:shadow-brand/35 group-hover:scale-105">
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

          <div className="flex items-center gap-2">
            <span className="text-base font-bold tracking-tight text-fg">
              DocNexus
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 font-mono text-[9px] font-semibold text-brand border border-brand/20">
              <Sparkles className="size-2.5" /> Enterprise
            </span>
          </div>
        </Link>

        {/* Right utility items */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-line bg-surface/60 backdrop-blur-md text-[11px] font-medium text-fg-muted">
            <ShieldCheck className="size-3 text-brand" />
            <span className="font-mono text-[10px]">Zero-Retention Vault</span>
          </div>

          <button
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="grid size-8 place-items-center rounded-lg border border-line bg-surface/80 backdrop-blur-md text-fg-muted shadow-sm transition-all hover:bg-surface-2 hover:text-fg hover:border-line-strong active:scale-95 cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="size-3.5 text-amber-400" strokeWidth={2} />
            ) : (
              <Moon className="size-3.5 text-slate-700" strokeWidth={2} />
            )}
          </button>
        </div>
      </header>

      {/* Main Auth Viewport: Strictly contained, no vertical scroll */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 flex items-center justify-center overflow-hidden">
        <Outlet />
      </main>

      {/* Atmospheric Compact Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 h-9 shrink-0 flex items-center justify-between text-[11px] text-fg-subtle font-medium border-t border-line/50">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-[10px]">Vector Ingestion Active · Llama-3.3-70B + Qwen2.5</span>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-mono text-fg-subtle/80">
          <span>SOC2 Type II</span>
          <span>© {new Date().getFullYear()} DocNexus</span>
        </div>
      </footer>
    </div>
  );
}

export default AuthLayout;
