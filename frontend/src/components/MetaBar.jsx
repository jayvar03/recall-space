export default function MetaBar({ results }) {
  const items = [
    { label: "Source", value: results.source?.length > 40 ? results.source.slice(0, 40) + "…" : results.source },
    { label: "Language", value: results.language === "hinglish" ? "Hinglish" : "English" },
    { label: "Processing time", value: `${results.processing_time_seconds}s` },
    { label: "Chunks", value: results.chunk_count },
    { label: "Knowledge", value: "Ready" },
  ];
  return (
    <div className="flex flex-wrap gap-x-8 gap-y-2 border-t border-border-soft pt-4 text-[12.5px]">
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-1.5">
          <span className="text-text-faint">{it.label}</span>
          <span className="font-medium text-text-muted">{it.value}</span>
        </div>
      ))}
    </div>
  );
}
