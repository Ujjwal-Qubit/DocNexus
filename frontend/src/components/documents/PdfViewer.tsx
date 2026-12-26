import { useEffect, useState } from "react";
import { X, ExternalLink, Loader2, AlertCircle } from "lucide-react";

import { streamDocument } from "../../api/documentApi";
import Button from "../common/Button";

type PdfViewerProps = {
  open: boolean;
  documentId: string | null;
  fileName: string;
  /** Jump straight to a page, e.g. when opening from a citation. */
  page?: number;
  onClose: () => void;
};

const PdfViewer = ({
  open,
  documentId,
  fileName,
  page,
  onClose,
}: PdfViewerProps) => {
  const [blobUrl, setBlobUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch the PDF (with our normal auth header) and turn it into a Blob
  // URL — MinIO can't be iframed directly, so this is what the iframe
  // actually points at.
  useEffect(() => {
    if (!open || !documentId) return;

    let cancelled = false;
    let objectUrl = "";

    setBlobUrl("");
    setError("");
    setLoading(true);

    streamDocument(documentId)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError("This document couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    // Blob URLs are only valid for this component's lifetime — revoking
    // them frees the memory the browser is holding for the file.
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, documentId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const src = blobUrl && page ? `${blobUrl}#page=${page}` : blobUrl;

  return (
    <div className="fixed inset-0 z-50 flex flex-col p-0 sm:p-6">
      <button
        aria-label="Close document"
        onClick={onClose}
        className="absolute inset-0 bg-fg/30 backdrop-blur-[2px]"
      />

      <div className="relative mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-none border-line bg-surface sm:rounded-xl sm:border sm:shadow-xl">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4">
          <p className="min-w-0 flex-1 truncate text-sm font-medium">
            {fileName}
          </p>

          {blobUrl && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                window.open(src, "_blank", "noopener,noreferrer")
              }
            >
              <ExternalLink className="size-3.5" strokeWidth={1.75} />
              New tab
            </Button>
          )}

          <button
            onClick={onClose}
            aria-label="Close document"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <X className="size-[18px]" strokeWidth={1.75} />
          </button>
        </header>

        <div className="min-h-0 flex-1 bg-surface-2">
          {loading ? (
            <div className="grid h-full place-items-center gap-2 text-sm text-fg-subtle">
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : error ? (
            <div className="grid h-full place-items-center px-6 text-center">
              <div className="flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-[13px] text-danger">
                <AlertCircle className="mt-px size-4 shrink-0" strokeWidth={2} />
                {error}
              </div>
            </div>
          ) : (
            <iframe src={src} title={fileName} className="size-full border-0" />
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfViewer;
