import { useMemo, useState } from "react";
import {
  FileText,
  Eye,
  Trash2,
  FileQuestion,
  Search,
  Lock,
  Users2,
  Globe,
  Calendar,
} from "lucide-react";

import { useDocumentStore } from "../../store/documentStore";
import type { AccessLevel, DocumentRecord } from "../../types/document";
import ConfirmDialog from "../common/ConfirmDialog";
import PdfViewer from "./PdfViewer";

const ACCESS_CONFIG: Record<
  AccessLevel,
  { badge: string; icon: typeof Lock; label: string }
> = {
  PRIVATE: {
    badge: "border-line bg-surface-2 text-fg-muted",
    icon: Lock,
    label: "Private",
  },
  TEAM: {
    badge: "border-brand/30 bg-brand-soft text-brand",
    icon: Users2,
    label: "Team",
  },
  PUBLIC: {
    badge: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
    icon: Globe,
    label: "Public",
  },
};

const FILTERS: { label: string; value: AccessLevel | "ALL" }[] = [
  { label: "All Scopes", value: "ALL" },
  { label: "Private", value: "PRIVATE" },
  { label: "Department", value: "TEAM" },
  { label: "Workspace Public", value: "PUBLIC" },
];

const formatDate = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const DocumentList = () => {
  const { documents, loading, remove } = useDocumentStore();

  const [query, setQuery] = useState("");
  const [accessFilter, setAccessFilter] = useState<AccessLevel | "ALL">("ALL");

  const [pendingDelete, setPendingDelete] = useState<DocumentRecord | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const [viewing, setViewing] = useState<DocumentRecord | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return documents.filter((doc) => {
      const matchesQuery =
        !needle || doc.File_Name.toLowerCase().includes(needle);
      const matchesAccess =
        accessFilter === "ALL" || doc.Access_Level === accessFilter;
      return matchesQuery && matchesAccess;
    });
  }, [documents, query, accessFilter]);

  const showControls = documents.length >= 1;

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    await remove(pendingDelete.Document_Id);
    setDeleting(false);
    setPendingDelete(null);
  };

  return (
    <section className="rounded-2xl border border-line/80 bg-surface/80 shadow-sm backdrop-blur-md overflow-hidden">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line/60 px-6 py-4 bg-surface-2/30">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-fg">
            Indexed Corpus
          </h2>
          <p className="text-xs text-fg-muted mt-0.5">
            Full-text chunked vectors ready for grounded retrieval.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-surface-2 border border-line text-fg">
          <span className="size-1.5 rounded-full bg-brand animate-pulse" />
          <strong className="text-brand tabular-nums">{documents.length}</strong>
          <span className="text-fg-muted font-normal font-sans">files indexed</span>
        </span>
      </header>

      {showControls && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-line/60 px-6 py-3 bg-surface/50">
          <div className="relative sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-fg-subtle"
              strokeWidth={2}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documents by name..."
              aria-label="Search documents"
              className="h-8.5 w-full rounded-xl border border-line bg-surface pl-8.5 pr-3 text-xs text-fg placeholder:text-fg-subtle transition-all focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand/20"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-line/60 bg-surface-2/40 p-1">
            {FILTERS.map((filter) => {
              const active = accessFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  onClick={() => setAccessFilter(filter.value)}
                  aria-pressed={active}
                  className={[
                    "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer",
                    active
                      ? "bg-brand text-black shadow-sm"
                      : "text-fg-muted hover:text-fg hover:bg-surface-2",
                  ].join(" ")}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-3 p-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl bg-surface-2/60"
            />
          ))}
        </div>
      ) : documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <div className="grid size-12 place-items-center rounded-2xl bg-surface-2 text-fg-subtle mb-3">
            <FileQuestion className="size-6" strokeWidth={1.8} />
          </div>
          <p className="text-sm font-semibold text-fg">Corpus is empty</p>
          <p className="mt-1 text-xs text-fg-muted max-w-xs">
            Ingest your first PDF or DOCX file to enable semantic answers with verifiable page citations.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-16 text-center text-xs text-fg-muted">
          No indexed documents match <span className="text-fg font-semibold">"{query}"</span>.
        </div>
      ) : (
        <ul className="divide-y divide-line/60">
          {filtered.map((doc) => {
            const conf = ACCESS_CONFIG[doc.Access_Level] ?? ACCESS_CONFIG.PRIVATE;
            const ScopeIcon = conf.icon;

            return (
              <li
                key={doc.Document_Id}
                className="group flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-surface-2/40"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 border border-line text-brand shadow-sm group-hover:scale-105 transition-transform">
                    <FileText className="size-5" strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-fg group-hover:text-brand transition-colors">
                      {doc.File_Name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 font-mono text-[10px] text-fg-subtle">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3" />
                        {formatDate(doc.Uploaded_At)}
                      </span>
                      <span>•</span>
                      <span>ID: {doc.Document_Id.slice(0, 8)}…</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider font-mono ${conf.badge}`}
                  >
                    <ScopeIcon className="size-2.5" />
                    <span>{conf.label}</span>
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setViewing(doc)}
                      aria-label={`View ${doc.File_Name}`}
                      title="Inspect PDF Viewer"
                      className="grid size-8 place-items-center rounded-lg text-fg-muted transition-all hover:bg-surface-2 hover:text-fg"
                    >
                      <Eye className="size-4" strokeWidth={1.8} />
                    </button>

                    <button
                      onClick={() => setPendingDelete(doc)}
                      aria-label={`Delete ${doc.File_Name}`}
                      title="Purge document vectors"
                      className="grid size-8 place-items-center rounded-lg text-fg-muted transition-all hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 className="size-4" strokeWidth={1.8} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Purge Document from Knowledge Index?"
        description={`"${pendingDelete?.File_Name ?? "This file"}" and all associated chunk embeddings will be permanently purged from the vector store. Future answers will no longer cite this document.`}
        confirmLabel="Purge Document"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      {/* PDF Viewer Modal */}
      <PdfViewer
        open={Boolean(viewing)}
        documentId={viewing?.Document_Id ?? null}
        fileName={viewing?.File_Name ?? ""}
        onClose={() => setViewing(null)}
      />
    </section>
  );
};

export default DocumentList;
