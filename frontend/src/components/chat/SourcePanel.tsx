import { useEffect } from "react";
import { X, FileText, ExternalLink } from "lucide-react";

import type { Source } from "../../types/chat";
import Button from "../common/Button";

type SourcePanelProps = {
  source: Source | null;
  onClose: () => void;
  /** Opens the source's page in the in-app PDF viewer (bypasses MinIO's
   *  frame restrictions, which block a direct presigned URL). */
  onOpenDocument: (source: Source) => void;
};

/**
 * The other half of the citation chip: shows exactly which passage the
 * answer came from, before the user commits to opening the whole PDF.
 */
const SourcePanel = ({ source, onClose, onOpenDocument }: SourcePanelProps) => {
  // Close on Escape.
  useEffect(() => {
    if (!source) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [source, onClose]);

  if (!source) return null;

  return (
    <>
      {/* Mobile scrim */}
      <button
        aria-label="Close source"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-fg/20 backdrop-blur-[2px] lg:hidden"
      />

      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-line bg-surface lg:static lg:z-auto lg:max-w-none lg:w-96 lg:shrink-0">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-line px-5">
          <p className="eyebrow flex-1">Source</p>
          <button
            onClick={onClose}
            aria-label="Close source"
            className="grid size-8 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <X className="size-[18px]" strokeWidth={1.75} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex items-start gap-2.5">
            <FileText
              className="mt-0.5 size-4 shrink-0 text-fg-subtle"
              strokeWidth={1.75}
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {source.document_name}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-fg-subtle">
                Page {source.page_number}
              </p>
            </div>
          </div>

          <blockquote className="mt-5 border-l-2 border-brand bg-brand-soft/40 px-4 py-3 text-[13px] leading-relaxed text-fg-muted">
            {source.chunk_text}
          </blockquote>
        </div>

        <footer className="shrink-0 border-t border-line p-4">
          <Button variant="secondary" fullWidth onClick={() => onOpenDocument(source)}>
            <ExternalLink className="size-4" strokeWidth={1.75} />
            Open page {source.page_number}
          </Button>
        </footer>
      </aside>
    </>
  );
};

export default SourcePanel;
