import { Fragment } from "react";

import type { Source } from "../../types/chat";

type AnswerTextProps = {
  content: string;
  sources?: Source[];
  onCitationClick?: (source: Source) => void;
};

const CITATION_PATTERN = /\[(\d+)\]/g;

const AnswerText = ({
  content,
  sources = [],
  onCitationClick,
}: AnswerTextProps) => {
  const findSource = (marker: string, num: number) =>
    sources.find((s) => s.citation === `[${marker}]` || s.citation === marker) ??
    sources[num - 1];

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  // Reset between renders — CITATION_PATTERN is global and stateful.
  CITATION_PATTERN.lastIndex = 0;

  while ((match = CITATION_PATTERN.exec(content)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(content.slice(lastIndex, match.index));
    }

    const num = Number(match[1]);
    const source = findSource(match[1], num);

    nodes.push(
      source ? (
        <button
          key={`${match.index}-${num}`}
          type="button"
          onClick={() => onCitationClick?.(source)}
          className="cite-chip"
          title={`${source.document_name} — page ${source.page_number}`}
        >
          {num}
        </button>
      ) : (
        <Fragment key={`${match.index}-${num}`}>{match[0]}</Fragment>
      )
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) nodes.push(content.slice(lastIndex));

  return (
    <div className="whitespace-pre-wrap text-[15px] leading-relaxed text-fg">
      {nodes}
    </div>
  );
};

export default AnswerText;
