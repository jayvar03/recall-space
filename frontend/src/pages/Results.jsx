import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ResultsTabs from "../components/ResultsTabs.jsx";
import MetaBar from "../components/MetaBar.jsx";
import TextBlock from "../components/TextBlock.jsx";
import OverviewPanel from "../components/OverviewPanel.jsx";
import TranscriptPanel from "../components/TranscriptPanel.jsx";
import RagChat from "../components/RagChat.jsx";

export default function Results({ analysis }) {
  const navigate = useNavigate();
  const { results, sessionId, reset } = analysis;
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    if (!results) navigate("/");
  }, [results, navigate]);

  if (!results) return null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight text-platinum-gradient">
            {results.title}
          </h1>
          <button
            onClick={() => {
              reset();
              navigate("/");
            }}
            className="shrink-0 rounded-lg border border-border px-4 py-2 text-[12.5px] text-text-muted transition-colors hover:border-platinum-soft hover:text-text-primary"
          >
            New analysis
          </button>
        </div>
        <MetaBar results={results} />
      </motion.div>

      <ResultsTabs active={tab} onChange={setTab} />

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="mt-6"
        >
          {tab === "overview" && <OverviewPanel results={results} onNavigate={setTab} />}
          {tab === "transcript" && <TranscriptPanel transcript={results.transcript} />}
          {tab === "summary" && <TextBlock title="Summary" content={results.summary} />}
          {tab === "chat" && <RagChat sessionId={sessionId} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
