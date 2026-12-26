import { useRef, useState } from "react";
import type { DragEvent } from "react";
import {
  UploadCloud,
  FileText,
  X,
  Lock,
  Users2,
  Globe,
  Sparkles,
  ChevronDown,
  Check,
} from "lucide-react";

import { useDocumentStore } from "../../store/documentStore";
import { useAuthStore } from "../../store/authStore";
import { ROLES } from "../../constants/roles";
import type { AccessLevel } from "../../types/document";
import Button from "../common/Button";

type Team = {
  Team_Id: string;
  Team_Name: string;
};

const ACCESS_OPTIONS: {
  level: AccessLevel;
  label: string;
  desc: string;
  icon: typeof Lock;
}[] = [
  {
    level: "PRIVATE",
    label: "Private Scope",
    desc: "Confidential to your identity. Isolated from colleagues.",
    icon: Lock,
  },
  {
    level: "TEAM",
    label: "Department Scope",
    desc: "Partitioned to verified members of the designated team.",
    icon: Users2,
  },
  {
    level: "PUBLIC",
    label: "Workspace Public",
    desc: "Indexed across the enterprise for organization-wide retrieval.",
    icon: Globe,
  },
];

const ACCEPTED_EXTENSIONS = [
  ".pdf",
  ".docx",
  ".doc",
  ".pptx",
  ".ppt",
  ".txt",
  ".md",
];

const ACCEPT_ATTR = ACCEPTED_EXTENSIONS.join(",");

const hasAcceptedExtension = (name: string) =>
  ACCEPTED_EXTENSIONS.some((ext) => name.toLowerCase().endsWith(ext));

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const UploadPanel = ({ teams }: { teams: Team[] }) => {
  const role = useAuthStore((state) => state.user?.role);
  const { upload, uploading } = useDocumentStore();

  const [file, setFile] = useState<File | null>(null);
  const [accessLevel, setAccessLevel] = useState<AccessLevel>("PRIVATE");
  const [teamId, setTeamId] = useState("");
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  const canShareWithTeam = role !== ROLES.MEMBER;
  const canSharePublicly =
    role === ROLES.ADMIN || role === ROLES.TEAM_LEADER;
  const mustPickTeam = role === ROLES.ADMIN && accessLevel === "TEAM";

  const availableAccessOptions = ACCESS_OPTIONS.filter((opt) => {
    if (opt.level === "PRIVATE") return true;
    if (opt.level === "TEAM") return canShareWithTeam;
    if (opt.level === "PUBLIC") return canSharePublicly;
    return false;
  });

  const accept = (candidate?: File | null) => {
    if (!candidate) return;
    if (!hasAcceptedExtension(candidate.name)) {
      setRejected(
        "Unsupported file type. Accepted formats: PDF, Word, PowerPoint, TXT, Markdown."
      );
      return;
    }
    setRejected("");
    setFile(candidate);
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    accept(event.dataTransfer.files?.[0]);
  };

  const handleUpload = async () => {
    if (!file || (mustPickTeam && !teamId)) return;
    const ok = await upload(file, accessLevel, teamId || null);
    if (ok) {
      setFile(null);
      setTeamId("");
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <section className="rounded-2xl border border-line/80 bg-surface/80 p-6 shadow-sm backdrop-blur-md">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand/10 text-brand border border-brand/20">
              <Sparkles className="size-3" />
              Document Ingestion
            </span>
          </div>
          <h2 className="mt-1.5 text-base font-bold tracking-tight text-fg">
            Ingest Knowledge Source
          </h2>
          <p className="mt-0.5 text-xs text-fg-muted">
            Documents are automatically partitioned, tokenized, and embedded into the vector graph.
          </p>
        </div>
      </div>

      {/* Dropzone Container */}
      {file ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-brand/40 bg-brand/5 p-3.5 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 border border-brand/20 text-brand">
              <FileText className="size-5" strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <span className="block truncate text-xs font-semibold text-fg">
                {file.name}
              </span>
              <span className="block font-mono text-[10px] text-brand uppercase font-bold mt-0.5">
                {formatSize(file.size)} • Ready for Embedding
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              setFile(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            aria-label="Remove file"
            disabled={uploading}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg disabled:opacity-50"
          >
            <X className="size-4" strokeWidth={2} />
          </button>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={[
            "mt-5 flex w-full flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed p-7 text-center transition-all duration-200 cursor-pointer",
            dragging
              ? "border-brand bg-brand/10 scale-[1.01]"
              : "border-line-strong/60 bg-surface-2/30 hover:border-brand/50 hover:bg-surface-2/60",
          ].join(" ")}
        >
          <div className="grid size-11 place-items-center rounded-2xl bg-brand/10 border border-brand/20 text-brand shadow-inner">
            <UploadCloud className="size-5" strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-xs font-semibold text-fg">
              Drag & drop document or <span className="text-brand underline underline-offset-2">browse files</span>
            </p>
            <p className="mt-1 font-mono text-[10px] text-fg-subtle">
              PDF, DOCX, PPTX, TXT, MD (Up to 50MB)
            </p>
          </div>
        </button>
      )}

      {rejected && (
        <p className="mt-2 text-xs font-medium text-danger">{rejected}</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        onChange={(e) => accept(e.target.files?.[0])}
        className="hidden"
      />

      {/* Access Tier Selectors */}
      <div className="mt-6 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-fg">
            Security Partition Scope
          </label>
          <span className="font-mono text-[10px] text-brand bg-brand/10 px-2 py-0.5 rounded-full border border-brand/20">
            RBAC Enforced
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {availableAccessOptions.map((opt) => {
            const Icon = opt.icon;
            const isSelected = accessLevel === opt.level;

            return (
              <button
                key={opt.level}
                type="button"
                onClick={() => setAccessLevel(opt.level)}
                className={[
                  "flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer relative",
                  isSelected
                    ? "border-brand/60 bg-brand/10 shadow-sm shadow-brand/10 ring-1 ring-brand/30"
                    : "border-line bg-surface-2/30 hover:border-line-strong hover:bg-surface-2/60",
                ].join(" ")}
              >
                <div
                  className={`grid size-8 shrink-0 place-items-center rounded-lg border mt-0.5 transition-colors ${
                    isSelected
                      ? "bg-brand/15 border-brand/30 text-brand"
                      : "bg-surface border-line text-fg-subtle"
                  }`}
                >
                  <Icon className="size-4" strokeWidth={1.8} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-fg tracking-tight">
                      {opt.label}
                    </span>
                    {isSelected ? (
                      <span className="grid size-4 place-items-center rounded-full bg-brand text-black shadow-xs">
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="size-4 rounded-full border border-line-strong/60" />
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-fg-muted">
                    {opt.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Admin Team Selection */}
      {mustPickTeam && (
        <div className="mt-4 flex flex-col gap-1.5">
          <label
            htmlFor="team-id"
            className="text-xs font-semibold text-fg"
          >
            Assign to Department Partition
          </label>

          <div className="relative">
            <select
              id="team-id"
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3 pr-8 text-xs text-fg transition-all hover:border-line-strong focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand/20 appearance-none cursor-pointer"
            >
              <option value="">Select target department space...</option>
              {teams.map((t) => (
                <option key={t.Team_Id} value={t.Team_Id}>
                  {t.Team_Name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-fg-subtle" />
          </div>
        </div>
      )}

      {/* Upload Action Button */}
      <Button
        onClick={handleUpload}
        loading={uploading}
        disabled={!file || (mustPickTeam && !teamId)}
        fullWidth
        className="mt-6 h-11 text-xs font-semibold shadow-md shadow-brand/15 active:scale-[0.98]"
      >
        {uploading ? "Extracting, Chunking & Embedding…" : "Ingest & Index Document"}
      </Button>
    </section>
  );
};

export default UploadPanel;
