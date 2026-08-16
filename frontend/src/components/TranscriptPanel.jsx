import { useMemo, useState } from "react";
import { Search, Copy, Check } from "lucide-react";

export default function TranscriptPanel({ transcript }) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const matchCount = useMemo(() => {
    if (!query.trim()) return 0;
    const re = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    return (transcript.match(re) || []).length;
  }, [transcript, query]);

  function copyTranscript() {
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function renderContent() {
    if (!query.trim()) return transcript;
    const parts = transcript.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="rounded bg-platinum/25 px-0.5 text-text-primary">
          {part}
        </mark>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-bg-tertiary px-3 py-2">
          <Search className="h-3.5 w-3.5 text-text-faint" strokeWidth={1.75} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transcript..."
            className="w-full bg-transparent text-[13px] text-text-primary placeholder:text-text-faint focus:outline-none"
          />
          {query && <span className="text-[11px] text-text-faint">{matchCount} matches</span>}
        </div>
        <button
          onClick={copyTranscript}
          className="flex items-center gap-1.5 self-start rounded-lg border border-border px-3 py-2 text-[12.5px] text-text-muted transition-colors hover:text-text-primary sm:self-auto"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy transcript"}
        </button>
      </div>
      <div className="max-h-[520px] overflow-y-auto rounded-xl border border-border-soft bg-bg-secondary p-5 text-[14px] leading-relaxed text-text-primary">
        {renderContent()}
      </div>
    </div>
  );
}
