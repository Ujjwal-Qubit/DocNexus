import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FileText,
  Users2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Search,
  Network,
  MessagesSquare,
  ShieldCheck,
  Eye,
  Plus,
  Compass,
} from "lucide-react";

import { useAuthStore } from "../../store/authStore";
import { useDocumentStore } from "../../store/documentStore";
import { getTeams } from "../../api/teamApi";
import type { Team } from "../../types/team";
import type { DocumentRecord } from "../../types/document";
import PdfViewer from "../../components/documents/PdfViewer";

const Dashboard = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { documents, error, notice, fetch, dismiss } = useDocumentStore();
  const [teams, setTeams] = useState<Team[]>([]);
  const [quickQuery, setQuickQuery] = useState("");
  const [viewingDoc, setViewingDoc] = useState<DocumentRecord | null>(null);

  useEffect(() => {
    void fetch();
  }, [fetch]);

  useEffect(() => {
    getTeams()
      .then(setTeams)
      .catch((err) => console.error(err));
  }, []);

  // Compute live breakdown stats
  const privateCount = useMemo(
    () => documents.filter((doc) => doc.Access_Level === "PRIVATE").length,
    [documents]
  );
  const teamCount = useMemo(
    () => documents.filter((doc) => doc.Access_Level === "TEAM").length,
    [documents]
  );
  const publicCount = useMemo(
    () => documents.filter((doc) => doc.Access_Level === "PUBLIC").length,
    [documents]
  );

  const privatePercent = documents.length ? Math.round((privateCount / documents.length) * 100) : 0;
  const teamPercent = documents.length ? Math.round((teamCount / documents.length) * 100) : 0;
  const publicPercent = documents.length ? Math.round((publicCount / documents.length) * 100) : 0;

  // Recent 5 documents
  const recentDocs = useMemo(
    () =>
      [...documents]
        .sort((a, b) => new Date(b.Uploaded_At).getTime() - new Date(a.Uploaded_At).getTime())
        .slice(0, 5),
    [documents]
  );

  const handleQuickAsk = (e: FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    // Navigate to new chat with search query
    navigate(`/chat/new?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  return (
    <div className="flex flex-col gap-8 pb-10">
      {/* Executive Welcome Hero & Quick Ask Prompt Bar */}
      <section className="relative p-6 sm:p-8 rounded-[2rem] bg-gradient-to-br from-surface via-surface/90 to-surface-2/40 border border-line shadow-xl overflow-hidden">
        {/* Subtle background glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-brand/10 blur-3xl" />

        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="eyebrow">Enterprise Intelligence</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-soft text-brand font-mono text-[10px] font-semibold border border-brand/20">
              <ShieldCheck className="size-3" />
              Role: {user?.role ?? "Member"}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-fg leading-tight">
            Welcome back, {user?.name?.split(" ")[0] ?? "Operator"}
          </h1>

          <p className="text-xs sm:text-sm text-fg-muted leading-relaxed">
            Query across <span className="text-fg font-semibold">{documents.length} indexed documents</span> in your workspace. Every answer cites exact source passages with verified cryptographic page coordinates.
          </p>

          {/* Quick Grounded Question Input */}
          <form onSubmit={handleQuickAsk} className="relative mt-2 max-w-2xl">
            <div className="relative flex items-center rounded-2xl border border-line bg-canvas/80 shadow-md backdrop-blur-md transition-all focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
              <Search className="size-4 ml-4 text-fg-subtle shrink-0" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Ask any question about your corporate documents or policies…"
                className="w-full bg-transparent px-3 py-3 text-xs sm:text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
              />
              <button
                type="submit"
                disabled={!quickQuery.trim()}
                className="mr-2 inline-flex items-center gap-1.5 h-8 px-3.5 rounded-xl bg-brand text-brand-fg text-xs font-semibold hover:bg-brand-hover active:scale-95 disabled:opacity-40 disabled:active:scale-100 transition-all cursor-pointer"
              >
                <span>Ask</span>
                <ArrowRight className="size-3" strokeWidth={2.5} />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Notice & Error Banners */}
      {(error || notice) && (
        <div
          role="status"
          className={[
            "flex items-start gap-2.5 rounded-xl border p-3 text-xs font-medium animate-in fade-in",
            error
              ? "border-danger/30 bg-danger-soft text-danger"
              : "border-brand/30 bg-brand-soft text-brand",
          ].join(" ")}
        >
          {error ? (
            <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          ) : (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          )}
          <span className="flex-1">{error || notice}</span>
          <button
            onClick={dismiss}
            className="font-semibold underline-offset-4 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Asymmetric Bento Metric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Bento 1: Document Corpus Ingested */}
        <div className="p-6 rounded-2xl border border-line bg-surface shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-brand" />
              <span className="eyebrow text-[11px]">Indexed Corpus</span>
            </div>
            <Link
              to="/documents"
              className="text-[11px] font-mono text-brand hover:underline flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight tabular-nums">
              {documents.length}
            </div>
            <p className="text-xs text-fg-subtle mt-1">Total active documents across all scopes</p>
          </div>

          {/* Scope Distribution Bar */}
          <div className="space-y-1.5 pt-2 border-t border-line/60">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-fg-muted">Private ({privateCount})</span>
              <span className="text-brand font-medium">Team ({teamCount})</span>
              <span className="text-fg-subtle">Public ({publicCount})</span>
            </div>
            <div className="w-full bg-surface-2 h-2 rounded-full overflow-hidden flex">
              <div
                style={{ width: `${privatePercent}%` }}
                className="bg-fg-muted h-full transition-all duration-500"
                title={`Private: ${privatePercent}%`}
              />
              <div
                style={{ width: `${teamPercent}%` }}
                className="bg-brand h-full transition-all duration-500"
                title={`Team: ${teamPercent}%`}
              />
              <div
                style={{ width: `${publicPercent}%` }}
                className="bg-blue-500 h-full transition-all duration-500"
                title={`Public: ${publicPercent}%`}
              />
            </div>
          </div>
        </div>

        {/* Bento 2: Multi-Tenant Team Isolation */}
        <div className="p-6 rounded-2xl border border-line bg-surface shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users2 className="size-4 text-brand" />
              <span className="eyebrow text-[11px]">Teams & RBAC</span>
            </div>
            <Link
              to="/teams"
              className="text-[11px] font-mono text-brand hover:underline flex items-center gap-1"
            >
              <span>View Roster</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight tabular-nums">
              {teams.length}
            </div>
            <p className="text-xs text-fg-subtle mt-1">Configured teams in workspace</p>
          </div>

          <div className="space-y-1 pt-2 border-t border-line/60 text-xs text-fg-muted">
            <div className="flex items-center justify-between">
              <span>Assigned Team ID:</span>
              <span className="font-mono font-semibold text-fg">{user?.team_id || "Unassigned"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Permission Tier:</span>
              <span className="font-semibold text-brand">{user?.role ?? "Member"}</span>
            </div>
          </div>
        </div>

        {/* Bento 3: Knowledge Graph Connectivity */}
        <div className="p-6 rounded-2xl border border-line bg-surface shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Network className="size-4 text-brand" />
              <span className="eyebrow text-[11px]">Knowledge Graph</span>
            </div>
            <Link
              to="/graph"
              className="text-[11px] font-mono text-brand hover:underline flex items-center gap-1"
            >
              <span>Explore 3D</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight tabular-nums">
              Active
            </div>
            <p className="text-xs text-fg-subtle mt-1">Local Ollama Qwen2.5 entity extraction</p>
          </div>

          <div className="pt-2 border-t border-line/60 flex items-center justify-between text-xs">
            <span className="text-fg-muted">Triplets Extracted:</span>
            <span className="font-mono text-brand font-semibold">Real-Time Sync</span>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Quick Actions & Recently Indexed Knowledge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Quick Actions Navigation Cards */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="text-sm font-bold tracking-tight text-fg">
            Workflow Launchpads
          </h2>

          <div className="space-y-2.5">
            <Link
              to="/chat/new"
              className="group p-4 rounded-2xl border border-line bg-surface hover:border-brand/50 hover:bg-surface-2 transition-all flex items-start gap-3 shadow-sm block"
            >
              <div className="size-9 rounded-xl bg-brand-soft border border-brand/20 flex items-center justify-center text-brand shrink-0 group-hover:scale-105 transition-transform">
                <MessagesSquare className="size-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-fg group-hover:text-brand transition-colors">
                    Start Grounded Chat
                  </span>
                  <ArrowRight className="size-3.5 text-fg-subtle group-hover:translate-x-1 transition-transform" />
                </div>
                <p className="text-[11px] text-fg-muted mt-0.5 leading-relaxed">
                  Interactive multi-turn conversation citing exact chunk page markers.
                </p>
              </div>
            </Link>

            <Link
              to="/documents"
              className="group p-4 rounded-2xl border border-line bg-surface hover:border-brand/50 hover:bg-surface-2 transition-all flex items-start gap-3 shadow-sm block"
            >
              <div className="size-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 shrink-0 group-hover:scale-105 transition-transform">
                <Plus className="size-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-fg group-hover:text-brand transition-colors">
                    Upload & Ingest Docs
                  </span>
                  <ArrowRight className="size-3.5 text-fg-subtle group-hover:translate-x-1 transition-transform" />
                </div>
                <p className="text-[11px] text-fg-muted mt-0.5 leading-relaxed">
                  Drop PDFs, Word, PPTs, or Markdown into your personal or team repository.
                </p>
              </div>
            </Link>

            <Link
              to="/graph"
              className="group p-4 rounded-2xl border border-line bg-surface hover:border-brand/50 hover:bg-surface-2 transition-all flex items-start gap-3 shadow-sm block"
            >
              <div className="size-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500 shrink-0 group-hover:scale-105 transition-transform">
                <Compass className="size-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-fg group-hover:text-brand transition-colors">
                    Traverse Knowledge Graph
                  </span>
                  <ArrowRight className="size-3.5 text-fg-subtle group-hover:translate-x-1 transition-transform" />
                </div>
                <p className="text-[11px] text-fg-muted mt-0.5 leading-relaxed">
                  Explore visual force-directed entities and relationships across files.
                </p>
              </div>
            </Link>
          </div>
        </div>

        {/* Right Column: Recently Indexed Knowledge Stream */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-tight text-fg">
              Recently Indexed Knowledge
            </h2>
            <Link
              to="/documents"
              className="text-xs font-mono text-brand hover:underline flex items-center gap-1"
            >
              <span>View all ({documents.length})</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>

          <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
            {recentDocs.length === 0 ? (
              <div className="p-8 text-center text-xs text-fg-muted space-y-2">
                <FileText className="size-6 mx-auto text-fg-subtle" />
                <p className="font-semibold text-fg">No documents uploaded yet</p>
                <p>Upload your first PDF or Word document to begin conversational Q&A.</p>
                <Link
                  to="/documents"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand text-brand-fg text-xs font-semibold mt-2"
                >
                  <Plus className="size-3.5" />
                  <span>Upload Document</span>
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {recentDocs.map((doc) => (
                  <li
                    key={doc.Document_Id}
                    className="p-3.5 sm:p-4 hover:bg-surface-2/60 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-9 rounded-xl bg-surface-2 border border-line flex items-center justify-center text-brand shrink-0">
                        <FileText className="size-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-fg truncate">
                          {doc.File_Name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] font-mono text-fg-subtle">
                          <span>{new Date(doc.Uploaded_At).toLocaleDateString()}</span>
                          <span>·</span>
                          <span
                            className={`px-1.5 py-0.2 rounded uppercase font-semibold ${
                              doc.Access_Level === "PRIVATE"
                                ? "bg-surface-2 text-fg-subtle"
                                : doc.Access_Level === "TEAM"
                                ? "bg-brand-soft text-brand border border-brand/20"
                                : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            }`}
                          >
                            {doc.Access_Level}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setViewingDoc(doc)}
                      className="size-8 rounded-lg border border-line hover:border-brand/40 hover:bg-surface-2 text-fg-subtle hover:text-fg flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      title="Preview PDF"
                    >
                      <Eye className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* PDF Stream Previewer Modal */}
      <PdfViewer
        open={Boolean(viewingDoc)}
        documentId={viewingDoc?.Document_Id ?? null}
        fileName={viewingDoc?.File_Name ?? ""}
        onClose={() => setViewingDoc(null)}
      />
    </div>
  );
};

export default Dashboard;
