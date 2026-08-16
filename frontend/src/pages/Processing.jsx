import { useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import AgentPipeline from "../components/AgentPipeline.jsx";
import ProcessingLog from "../components/ProcessingLog.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import { AGENTS } from "../constants/agents.js";

const STAGE_LOADING_TEXT = {
  ingest: "Preparing source...",
  transcription: "Transcribing conversation...",
  title: "Naming the session...",
  summary: "Writing the summary...",
  rag: "Building semantic index...",
};

export default function Processing({ analysis }) {
  const navigate = useNavigate();
  const { phase, stages, overallProgress, log, error, sessionId } = analysis;

  useEffect(() => {
    if (!sessionId && phase === "idle") {
      navigate("/");
    }
  }, [sessionId, phase, navigate]);

  useEffect(() => {
    if (phase === "completed" && analysis.results) {
      const timer = setTimeout(() => {
        navigate("/results");
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [phase, analysis.results, navigate]);

  useEffect(() => {
    if (phase === "error") {
      navigate("/", { state: { error: error || "Recall Space backend is unreachable." } });
    }
  }, [phase, error, navigate]);

  if (phase === "error") return null;

  const currentStage = AGENTS.find((a) => stages[a.id]?.status === "running");
  const statusText = currentStage
    ? STAGE_LOADING_TEXT[currentStage.id]
    : overallProgress >= 100
    ? "Knowledge ready. Opening results..."
    : "Preparing source...";

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">{statusText}</h1>
        <p className="mt-1 text-[13px] text-text-faint">Session {sessionId}</p>
      </motion.div>

      <div className="mb-8">
        <ProgressBar progress={overallProgress} label="Overall progress" />
      </div>

      <div className="mb-6">
        <AgentPipeline stages={stages} />
      </div>

      <div className="h-[260px]">
        <ProcessingLog log={log} />
      </div>
    </div>
  );
}
