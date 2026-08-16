import { Clock, Layers, Languages, FileText } from "lucide-react";
import Markdown from "./Markdown.jsx";

function wordCount(text) {
  return text ? text.trim().split(/\s+/).length : 0;
}

// Pulls the "Key Highlights" section out of the summary, if present, so the
// overview shows a quick scan rather than repeating the full summary text.
function extractHighlights(summary) {
  if (!summary) return null;
  const match = summary.match(/key highlights[:\s]*\n([\s\S]*)/i);
  if (match) return match[1].trim();
  const firstParagraph = summary.split(/\n\s*\n/)[0];
  return firstParagraph?.trim() || null;
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border-soft bg-panel/50 px-4 py-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-bg-secondary">
        <Icon className="h-4 w-4 text-platinum-soft" strokeWidth={1.75} />
      </span>
      <div>
        <div className="text-[15px] font-semibold text-text-primary">{value}</div>
        <div className="text-[11.5px] text-text-faint">{label}</div>
      </div>
    </div>
  );
}

export default function OverviewPanel({ results, onNavigate }) {
  const highlights = extractHighlights(results.summary);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={Languages}
          label="Language"
          value={results.language === "hinglish" ? "Hinglish" : "English"}
        />
        <StatCard icon={Clock} label="Processing time" value={`${results.processing_time_seconds}s`} />
        <StatCard icon={Layers} label="Chunks processed" value={results.chunk_count} />
        <StatCard icon={FileText} label="Transcript words" value={wordCount(results.transcript)} />
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[13px] font-semibold uppercase tracking-widest text-text-faint">
            Key Highlights
          </h3>
          <button
            onClick={() => onNavigate?.("summary")}
            className="text-[12px] font-medium text-platinum-soft hover:text-text-primary"
          >
            Full summary &rarr;
          </button>
        </div>
        {highlights ? (
          <Markdown content={highlights} />
        ) : (
          <p className="text-[13px] text-text-faint">No summary available yet.</p>
        )}
      </div>
    </div>
  );
}
