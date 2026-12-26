import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  ChevronRight,
  AlertCircle,
  MessagesSquare,
  Sparkles,
  Clock,
  ArrowRight,
} from "lucide-react";

import { getConversations } from "../../api/chatApi";
import type { Conversation } from "../../types/chat";
import { formatRelative, formatAbsolute, toTime } from "../../utils/date";

const SUGGESTIONS = [
  "Summarize key liability clauses in the Master Services Agreement.",
  "What is our Sev-1 escalation hierarchy and SLA window?",
  "Which compliance documents mandate AES-256 data encryption?",
];

const ChatList = () => {
  const navigate = useNavigate();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getConversations()
      .then(setConversations)
      .catch((err) => {
        console.error(err);
        setError("Couldn't load your conversations.");
      })
      .finally(() => setLoading(false));
  }, []);

  const sorted = useMemo(
    () =>
      [...conversations].sort(
        (a, b) => toTime(b.Updated_At) - toTime(a.Updated_At)
      ),
    [conversations]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return sorted;

    return sorted.filter(
      (c) =>
        c.Title?.toLowerCase().includes(needle) ||
        c.Last_Message?.toLowerCase().includes(needle)
    );
  }, [sorted, query]);

  const latest = sorted[0];

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-line/60">
        <div>
          <div className="flex items-center gap-2">
            <span className="eyebrow">Conversational RAG</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-brand-soft text-brand font-semibold border border-brand/20">
              {conversations.length} Active Sessions
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-fg">
            Grounded Conversations
          </h1>
          {!loading && (
            <p className="mt-1 text-xs text-fg-muted flex items-center gap-1.5 font-mono">
              <Clock className="size-3 text-fg-subtle" />
              <span>
                {conversations.length === 0
                  ? "No conversation history"
                  : `Last active ${formatRelative(latest?.Updated_At)}`}
              </span>
            </p>
          )}
        </div>

        <button
          onClick={() => navigate("/chat/new")}
          className="group inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-brand text-brand-fg font-semibold text-xs shadow-md shadow-brand/20 hover:bg-brand-hover active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="size-4" strokeWidth={2.5} />
          <span>New Chat</span>
        </button>
      </header>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-soft p-3 text-xs font-medium text-danger animate-in fade-in"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          <span className="flex-1">{error}</span>
          <button
            onClick={() => setError("")}
            className="font-semibold underline-offset-4 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search Filter Bar */}
      {!loading && conversations.length > 0 && (
        <div className="relative max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
            strokeWidth={1.75}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations by title or content…"
            className="h-10 w-full rounded-xl border border-line bg-surface pl-9 pr-3 text-xs text-fg placeholder:text-fg-subtle transition-all focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </div>
      )}

      {/* Conversations Stream */}
      {loading ? (
        <div className="flex flex-col gap-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-2xl border border-line bg-surface-2"
            />
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-surface p-8 sm:p-12 text-center shadow-sm space-y-4">
          <div className="size-12 rounded-2xl bg-brand-soft border border-brand/20 flex items-center justify-center text-brand">
            <MessagesSquare className="size-6" />
          </div>

          <div className="space-y-1 max-w-md">
            <h2 className="text-base font-bold text-fg">No conversations initiated</h2>
            <p className="text-xs text-fg-muted leading-relaxed">
              Launch a grounded Q&A session. Every claim cites exact document chunks with verifiable page coordinates.
            </p>
          </div>

          {/* Quick Suggestion Prompts */}
          <div className="w-full max-w-lg space-y-2 pt-2">
            <span className="eyebrow block text-left">Suggested Queries</span>
            {SUGGESTIONS.map((sug) => (
              <button
                key={sug}
                onClick={() => navigate(`/chat/new?q=${encodeURIComponent(sug)}`)}
                className="w-full text-left p-3 rounded-xl border border-line bg-surface-2/60 hover:bg-surface-2 hover:border-brand/40 transition-all flex items-center justify-between text-xs text-fg group cursor-pointer"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Sparkles className="size-3.5 text-brand shrink-0" />
                  <span className="truncate">{sug}</span>
                </div>
                <ArrowRight className="size-3.5 text-fg-subtle group-hover:translate-x-0.5 group-hover:text-brand transition-all shrink-0" />
              </button>
            ))}
          </div>

          <button
            onClick={() => navigate("/chat/new")}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-brand text-brand-fg font-semibold text-xs shadow-md shadow-brand/20 hover:bg-brand-hover transition-all cursor-pointer mt-2"
          >
            <Plus className="size-4" strokeWidth={2.5} />
            <span>Launch First Conversation</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 rounded-2xl border border-line bg-surface text-center text-xs text-fg-muted">
          No conversations matching <span className="font-semibold text-fg">"{query}"</span>.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filtered.map((conversation) => (
            <Link
              key={conversation.Conversation_Id}
              to={`/chat/${conversation.Conversation_Id}`}
              className="group flex items-center justify-between gap-4 p-4 rounded-2xl border border-line bg-surface hover:border-brand/40 hover:bg-surface-2/60 transition-all shadow-sm"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-3">
                  <h2 className="text-sm font-bold text-fg group-hover:text-brand transition-colors truncate">
                    {conversation.Title || "Untitled Discussion"}
                  </h2>
                  <span
                    title={formatAbsolute(conversation.Updated_At)}
                    className="font-mono text-[10px] text-fg-subtle shrink-0"
                  >
                    {formatRelative(conversation.Updated_At)}
                  </span>
                </div>

                <p className="text-xs text-fg-muted truncate">
                  {conversation.Last_Message || "Ready for query…"}
                </p>
              </div>

              <ChevronRight
                className="size-4 text-fg-subtle group-hover:text-brand group-hover:translate-x-0.5 transition-all shrink-0"
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatList;
