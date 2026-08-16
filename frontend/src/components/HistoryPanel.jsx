import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { History, Trash2, ChevronRight } from "lucide-react";
import { removeFromHistory, clearHistory } from "../utils/history.js";

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export default function HistoryPanel({ entries, setEntries, onOpen }) {
  const navigate = useNavigate();

  if (!entries || entries.length === 0) return null;

  function open(entry) {
    onOpen(entry);
    navigate("/results");
  }

  function remove(e, sessionId) {
    e.stopPropagation();
    removeFromHistory(sessionId);
    setEntries(entries.filter((en) => en.session_id !== sessionId));
  }

  function clearAll() {
    clearHistory();
    setEntries([]);
  }

  return (
    <div className="mt-16">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-widest text-text-faint">
          <History className="h-3.5 w-3.5" strokeWidth={1.75} />
          Recent Sessions
        </h3>
        <button
          onClick={clearAll}
          className="text-[11.5px] text-text-faint hover:text-status-error"
        >
          Clear history
        </button>
      </div>

      <div className="glass-panel divide-y divide-border-soft overflow-hidden rounded-2xl">
        <AnimatePresence initial={false}>
          {entries.map((entry) => (
            <motion.button
              key={entry.session_id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
              onClick={() => open(entry)}
              className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-panel/60"
            >
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-medium text-text-primary">{entry.title}</div>
                <div className="mt-0.5 truncate text-[12px] text-text-faint">
                  {entry.language === "hinglish" ? "Hinglish" : "English"} &middot; {timeAgo(entry.saved_at)}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  onClick={(e) => remove(e, entry.session_id)}
                  aria-label="Remove from history"
                  className="rounded-md p-1.5 text-text-faint hover:bg-bg-secondary hover:text-status-error"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
                <ChevronRight className="h-4 w-4 text-text-faint" strokeWidth={1.75} />
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
