import { motion } from "framer-motion";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "transcript", label: "Transcript" },
  { id: "summary", label: "Summary" },
  { id: "chat", label: "RAG Chat" },
];

export default function ResultsTabs({ active, onChange }) {
  return (
    <div className="scrollbar-none flex gap-1 overflow-x-auto border-b border-border-soft">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className="relative whitespace-nowrap px-4 py-3 text-[13px] font-medium text-text-muted transition-colors hover:text-text-primary focus-visible:outline-none"
          aria-current={active === tab.id ? "page" : undefined}
        >
          <span className={active === tab.id ? "text-text-primary" : ""}>{tab.label}</span>
          {active === tab.id && (
            <motion.span
              layoutId="tab-indicator"
              className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-platinum"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
