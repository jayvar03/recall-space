import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, X } from "lucide-react";
import SourceInput from "../components/SourceInput.jsx";
import AgentPipeline from "../components/AgentPipeline.jsx";
import EmptyState from "../components/EmptyState.jsx";
import HistoryPanel from "../components/HistoryPanel.jsx";
import { getHistory } from "../utils/history.js";

const IDLE_STAGES = {};

export default function Dashboard({ onStart, hasActiveSession, onOpenHistory }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [errorMessage, setErrorMessage] = useState(location.state?.error || null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  function handleStart(payload) {
    onStart(payload);
    navigate("/processing");
  }

  function dismissError() {
    setErrorMessage(null);
    navigate(location.pathname, { replace: true, state: {} });
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.25 }}
            className="mb-6 overflow-hidden"
          >
            <div className="flex items-start gap-3 rounded-xl border border-status-error/30 bg-status-error/[0.08] px-5 py-4">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-error" strokeWidth={2} />
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-medium text-text-primary">Analysis failed</div>
                <p className="mt-0.5 text-[13px] text-text-muted">{errorMessage}</p>
              </div>
              <button
                onClick={dismissError}
                aria-label="Dismiss"
                className="shrink-0 rounded-md p-1 text-text-faint hover:bg-panel hover:text-text-primary"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-12 bg-dot-texture bg-dot-grid rounded-3xl border border-border-soft px-8 py-14 text-center sm:px-14"
      >
        <span className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-panel/60 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-text-faint">
          AI Research Workspace
        </span>
        <h1 className="mx-auto max-w-2xl text-4xl font-semibold tracking-tight text-platinum-gradient sm:text-5xl">
          Turn conversations into intelligence.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] text-text-muted">
          Recall Space transforms audio and video into professional summaries, a searchable
          transcript, and a knowledge base you can ask questions against.
        </p>
        <div className="mx-auto mt-6 flex max-w-md flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11.5px] text-text-faint">
          <span>Whisper</span>
          <span className="opacity-40">&middot;</span>
          <span>Sarvam AI</span>
          <span className="opacity-40">&middot;</span>
          <span>Mistral</span>
          <span className="opacity-40">&middot;</span>
          <span>Chroma</span>
        </div>
      </motion.div>

      <div className="mx-auto mt-8 max-w-xl">
        <SourceInput onStart={handleStart} disabled={hasActiveSession} />
      </div>

      <div className="mt-16">
        <h3 className="mb-4 text-center text-[13px] font-semibold uppercase tracking-widest text-text-faint">
          Explore Pipeline
        </h3>
        <AgentPipeline stages={IDLE_STAGES} />
      </div>

      {history.length > 0 ? (
        <HistoryPanel entries={history} setEntries={setHistory} onOpen={onOpenHistory} />
      ) : (
        <div className="mt-10">
          <EmptyState
            title="No analysis yet"
            subtitle="Paste a YouTube URL or upload a recording to begin."
          />
        </div>
      )}
    </div>
  );
}
