import { X, ArrowRight, Quote, Loader2, BookOpen } from "lucide-react";

import type { GraphNode, NodeDetails } from "../../types/graph";
import { colorFor } from "./graphTheme";

type NodePanelProps = {
  node: GraphNode;
  details: NodeDetails | null;
  loading: boolean;
  labelOf: (id: string) => string;
  onNavigate: (nodeId: string) => void;
  onClose: () => void;
};

const NodePanel = ({
  node,
  details,
  loading,
  labelOf,
  onNavigate,
  onClose,
}: NodePanelProps) => {
  const relationships = details?.relationships ?? [];
  const chunks = details?.node?.Source_Chunks ?? [];

  return (
    <aside className="absolute inset-y-4 right-4 z-20 flex w-80 sm:w-96 flex-col overflow-hidden rounded-2xl border border-line bg-surface/95 backdrop-blur-xl shadow-2xl transition-all duration-300">
      <header className="flex items-start gap-3 border-b border-line p-4">
        <span
          className="mt-1 size-3 shrink-0 rounded-full shadow-sm"
          style={{ backgroundColor: colorFor(node.type) }}
        />

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold tracking-tight text-fg">
            {node.label}
          </h3>
          <p className="mt-0.5 font-mono text-[10px] uppercase font-semibold tracking-wider text-brand">
            {node.type}
          </p>
        </div>

        <button
          onClick={onClose}
          aria-label="Close"
          className="grid size-7 shrink-0 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg cursor-pointer"
        >
          <X className="size-4" strokeWidth={2} />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="grid place-items-center py-16 text-fg-subtle">
            <Loader2 className="size-5 animate-spin text-brand" />
            <span className="text-xs font-mono text-fg-subtle mt-2">Traversing graph relations…</span>
          </div>
        ) : (
          <>
            {/* Relationships Section */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-[10px]">
                  {relationships.length} Connection{relationships.length === 1 ? "" : "s"}
                </span>
                <span className="text-[10px] font-mono text-brand">Ollama Graph</span>
              </div>

              {relationships.length === 0 ? (
                <div className="p-3 rounded-xl border border-line bg-surface-2/40 text-xs text-fg-subtle">
                  No direct relational connections recorded.
                </div>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {relationships.map((rel, index) => {
                    const otherId =
                      rel.Source_Id === node.id ? rel.Target_Id : rel.Source_Id;
                    if (!otherId) return null;

                    return (
                      <li key={`${otherId}-${index}`}>
                        <button
                          onClick={() => onNavigate(otherId)}
                          className="group flex w-full items-center gap-2 rounded-xl border border-line/60 bg-surface-2/40 p-2.5 text-left transition-all hover:border-brand/40 hover:bg-surface-2 cursor-pointer"
                        >
                          <span className="font-mono text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-brand-soft text-brand">
                            {rel.Type ?? "relates"}
                          </span>
                          <ArrowRight
                            className="size-3 text-fg-subtle group-hover:translate-x-0.5 transition-transform"
                            strokeWidth={2}
                          />
                          <span className="min-w-0 flex-1 truncate text-xs font-medium text-fg group-hover:text-brand transition-colors">
                            {labelOf(otherId)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Source Passages Section */}
            <section className="space-y-2 pt-2 border-t border-line/60">
              <div className="flex items-center gap-1.5">
                <BookOpen className="size-3.5 text-brand" />
                <span className="eyebrow text-[10px]">
                  {chunks.length} Extracted Chunk{chunks.length === 1 ? "" : "s"}
                </span>
              </div>

              {chunks.length === 0 ? (
                <div className="p-3 rounded-xl border border-line bg-surface-2/40 text-xs text-fg-subtle">
                  No source chunk passages recorded for this entity.
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {chunks.map((chunk, index) => (
                    <blockquote
                      key={index}
                      className="rounded-xl border border-line/60 bg-surface-2/40 p-3 text-xs leading-relaxed text-fg-muted"
                    >
                      <Quote className="size-3 text-brand mb-1 shrink-0" />
                      <span className="line-clamp-6">{chunk}</span>
                    </blockquote>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </aside>
  );
};

export default NodePanel;
