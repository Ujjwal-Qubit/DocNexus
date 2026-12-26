import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowUp,
  ArrowLeft,
  Sparkles,
  Trash2,
  FileText,
  AlertCircle,
  Layers,
} from "lucide-react";

import { useChatStore } from "../../store/chatStore";
import type { Source } from "../../types/chat";
import AnswerText from "../../components/chat/AnswerText";
import SourcePanel from "../../components/chat/SourcePanel";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import PdfViewer from "../../components/documents/PdfViewer";

const SUGGESTIONS = [
  "What are the payment terms in the latest agreement?",
  "Summarise the escalation process for a Sev-1 incident.",
  "Which documents mention data retention?",
];

/** Pull the number out of a citation string like "[2]" so the source list
 *  matches the inline chip rather than restarting from 1. */
const citationNumber = (citation: string | undefined, fallback: number) =>
  citation?.match(/\d+/)?.[0] ?? String(fallback);

const Chat = () => {
  const navigate = useNavigate();
  const { conversationId: routeId } = useParams();

  const {
    conversationId,
    title,
    messages,
    loading,
    loadingHistory,
    error,
    ask,
    loadConversation,
    startNew,
    removeCurrent,
    dismissError,
  } = useChatStore();

  const [query, setQuery] = useState("");
  const [activeSource, setActiveSource] = useState<Source | null>(null);
  const [viewingSource, setViewingSource] = useState<Source | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // The source of truth is the URL: load (or reset) whenever it changes.
  useEffect(() => {
    if (!routeId || routeId === "new") startNew();
    else void loadConversation(routeId);
  }, [routeId, loadConversation, startNew]);

  // Keep the newest message in view.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Grow the composer with its content, up to a ceiling.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [query]);

  const submit = async (text?: string) => {
    const value = (text ?? query).trim();
    if (!value || loading) return;

    const wasNew = !conversationId;
    setQuery("");

    const id = await ask(value);

    // A fresh chat only gets its real URL once the server has minted an id.
    if (wasNew && id) navigate(`/chat/${id}`, { replace: true });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await removeCurrent();
      navigate("/chat");
    } catch (err) {
      console.error(err);
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  const isNew = !conversationId;
  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-full">
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Conversation header */}
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface px-4">
          <Link
            to="/chat"
            aria-label="Back to conversations"
            className="grid size-8 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <ArrowLeft className="size-[18px]" strokeWidth={1.75} />
          </Link>

          <h1 className="min-w-0 flex-1 truncate text-sm font-medium">
            {isNew ? "New chat" : title || "Conversation"}
          </h1>

          {!isNew && (
            <button
              onClick={() => setConfirmOpen(true)}
              aria-label="Delete conversation"
              className="grid size-8 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="size-4" strokeWidth={1.75} />
            </button>
          )}
        </header>

        {/* Conversation */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-5 py-8">
            {loadingHistory ? (
              <div className="flex flex-col gap-8">
                <div className="flex justify-end">
                  <div className="h-11 w-2/3 animate-pulse rounded-2xl bg-surface-2" />
                </div>
                <div className="h-28 w-full animate-pulse rounded-lg bg-surface-2" />
                <div className="flex justify-end">
                  <div className="h-11 w-1/2 animate-pulse rounded-2xl bg-surface-2" />
                </div>
              </div>
            ) : isEmpty ? (
              <div className="flex flex-col items-center pt-16 text-center">
                <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Layers className="size-5" strokeWidth={1.75} />
                </span>
                <h2 className="mt-5 text-xl font-semibold tracking-tight">
                  Ask your team's documents
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-fg-muted">
                  Every answer cites the pages it came from. Click a citation to
                  read the passage it used.
                </p>

                <div className="mt-8 flex w-full max-w-lg flex-col gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => void submit(suggestion)}
                      className="group flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-left text-sm text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                    >
                      <Sparkles
                        className="size-4 shrink-0 text-fg-subtle transition-colors group-hover:text-brand"
                        strokeWidth={1.75}
                      />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-8">
                {messages.map((message) =>
                  message.role === "user" ? (
                    <div key={message.id} className="flex justify-end">
                      <p className="max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-surface-2 px-4 py-2.5 text-[15px] leading-relaxed">
                        {message.content}
                      </p>
                    </div>
                  ) : (
                    <div key={message.id}>
                      <AnswerText
                        content={message.content}
                        sources={message.sources}
                        onCitationClick={setActiveSource}
                      />

                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-5 border-t border-line pt-4">
                          <p className="eyebrow mb-2.5">
                            {message.sources.length} source
                            {message.sources.length > 1 ? "s" : ""}
                          </p>

                          <ul className="flex flex-col gap-1">
                            {message.sources.map((source, index) => (
                              <li key={source.chunk_id}>
                                <button
                                  onClick={() => setActiveSource(source)}
                                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
                                >
                                  <span className="cite-chip">
                                    {citationNumber(source.citation, index + 1)}
                                  </span>
                                  <FileText
                                    className="size-3.5 shrink-0 text-fg-subtle"
                                    strokeWidth={1.75}
                                  />
                                  <span className="truncate text-[13px] text-fg-muted">
                                    {source.document_name}
                                  </span>
                                  <span className="ml-auto shrink-0 font-mono text-[11px] text-fg-subtle">
                                    p.{source.page_number}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )
                )}

                {loading && (
                  <div className="flex items-center gap-2 text-sm text-fg-subtle">
                    <span className="flex gap-1">
                      {[0, 150, 300].map((delay) => (
                        <span
                          key={delay}
                          className="size-1.5 animate-bounce rounded-full bg-fg-subtle"
                          style={{ animationDelay: `${delay}ms` }}
                        />
                      ))}
                    </span>
                    Searching your documents
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}
          </div>
        </div>

        {/* Composer */}
        <div className="shrink-0 border-t border-line bg-surface">
          <div className="mx-auto w-full max-w-3xl px-5 py-4">
            {error && (
              <div
                role="alert"
                className="mb-3 flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-[13px] text-danger"
              >
                <AlertCircle className="mt-px size-4 shrink-0" strokeWidth={2} />
                <span className="flex-1">{error}</span>
                <button
                  onClick={dismissError}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="flex items-end gap-2 rounded-xl border border-line bg-canvas p-2 transition-colors focus-within:border-brand">
              <textarea
                ref={textareaRef}
                rows={1}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question about your documents…"
                className="max-h-44 flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-relaxed text-fg outline-none placeholder:text-fg-subtle"
              />

              <button
                onClick={() => void submit()}
                disabled={!query.trim() || loading}
                aria-label="Send question"
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand text-brand-fg transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-brand"
              >
                <ArrowUp className="size-[18px]" strokeWidth={2.25} />
              </button>
            </div>

            <p className="mt-2 font-mono text-[11px] text-fg-subtle">
              Enter to send · Shift+Enter for a new line
            </p>
          </div>
        </div>
      </div>

      <SourcePanel
        source={activeSource}
        onClose={() => setActiveSource(null)}
        onOpenDocument={setViewingSource}
      />

      <PdfViewer
        open={Boolean(viewingSource)}
        documentId={viewingSource?.document_id ?? null}
        fileName={viewingSource?.document_name ?? ""}
        page={viewingSource?.page_number}
        onClose={() => setViewingSource(null)}
      />

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this conversation?"
        description={`${
          title || "This conversation"
        } and all of its messages will be permanently removed.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default Chat;
