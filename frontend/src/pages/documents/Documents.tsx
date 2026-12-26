import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Plus,
} from "lucide-react";

import { useDocumentStore } from "../../store/documentStore";
import { getTeams } from "../../api/teamApi";
import type { Team } from "../../types/team";
import UploadPanel from "../../components/documents/UploadPanel";
import DocumentList from "../../components/documents/DocumentList";

const Documents = () => {
  const { documents, error, notice, fetch, dismiss } = useDocumentStore();
  const [teams, setTeams] = useState<Team[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    void fetch();
  }, [fetch]);

  useEffect(() => {
    getTeams()
      .then(setTeams)
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-line/60">
        <div>
          <div className="flex items-center gap-2">
            <span className="eyebrow">Enterprise Corpus</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-brand-soft text-brand font-semibold border border-brand/20">
              {documents.length} Files Indexed
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-fg">
            Document Repository
          </h1>
          <p className="mt-1 text-xs text-fg-muted max-w-xl">
            Upload PDFs, Office files, and Markdown. Every file is chunked, embedded, and assigned role-based permissions for traceable Q&A citations.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal((prev) => !prev)}
          className="group inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-brand text-brand-fg font-semibold text-xs shadow-md shadow-brand/20 hover:bg-brand-hover active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="size-4" strokeWidth={2.5} />
          <span>{showUploadModal ? "Hide Ingestion Dock" : "Add Documents"}</span>
        </button>
      </header>

      {/* Status Notice & Error Banners */}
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

      {/* Main Grid: Upload Dock & Document Data Table */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Collapsible / Responsive Upload Panel */}
        <div className={`transition-all duration-300 ${showUploadModal ? "lg:col-span-4" : "hidden lg:block lg:col-span-4"}`}>
          <div className="sticky top-6">
            <UploadPanel teams={teams} />
          </div>
        </div>

        {/* Primary Document Table */}
        <div className={showUploadModal ? "lg:col-span-8" : "lg:col-span-8"}>
          <DocumentList />
        </div>
      </div>
    </div>
  );
};

export default Documents;
