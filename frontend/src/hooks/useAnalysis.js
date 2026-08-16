import { useCallback, useRef, useState } from "react";
import { startAnalysis, startAnalysisUpload, getResults, subscribeToEvents } from "../services/api.js";
import { AGENTS } from "../constants/agents.js";
import { saveToHistory } from "../utils/history.js";

function emptyStages() {
  const s = {};
  AGENTS.forEach((a) => {
    s[a.id] = { status: "pending", progress: 0, message: "" };
  });
  return s;
}

// Drives one analysis run: kicks off the backend job, subscribes to real SSE
// progress, keeps a log of real backend events, and fetches final results.
export function useAnalysis() {
  const [sessionId, setSessionId] = useState(null);
  const [phase, setPhase] = useState("idle"); // idle | processing | completed | error
  const [stages, setStages] = useState(emptyStages());
  const [overallProgress, setOverallProgress] = useState(0);
  const [log, setLog] = useState([]);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const closeRef = useRef(null);

  const appendLog = useCallback((entry) => {
    setLog((prev) => [...prev, { ...entry, ts: Date.now() }]);
  }, []);

  const handleEvent = useCallback(
    (event) => {
      if (event.type === "status") {
        if (event.status === "completed") {
          setOverallProgress(100);
          appendLog({ stage: "system", message: "Knowledge ready." });
        } else if (event.status === "error") {
          setPhase("error");
          setError(event.message || "Analysis failed.");
          appendLog({ stage: event.stage || "system", message: `Error: ${event.message}` });
        }
        return;
      }
      // Regular agent progress event: { stage, status, progress, message, overall_progress }
      setStages((prev) => ({
        ...prev,
        [event.stage]: { status: event.status, progress: event.progress, message: event.message },
      }));
      if (typeof event.overall_progress === "number") {
        setOverallProgress(event.overall_progress);
      }
      if (event.message) {
        appendLog({ stage: event.stage, message: event.message });
      }
    },
    [appendLog]
  );

  const run = useCallback(
    async ({ source, file, language }) => {
      setPhase("processing");
      setStages(emptyStages());
      setOverallProgress(0);
      setLog([]);
      setResults(null);
      setError(null);

      try {
        const { session_id } = file
          ? await startAnalysisUpload(file, language)
          : await startAnalysis(source, language);
        setSessionId(session_id);

        appendLog({ stage: "input", message: "Source received." });

        closeRef.current = subscribeToEvents(
          session_id,
          async (event) => {
            handleEvent(event);
            if (event.type === "status" && event.status === "completed") {
              try {
                const data = await getResults(session_id);
                setResults(data);
                saveToHistory(data);
                setPhase("completed");
              } catch (err) {
                setPhase("error");
                setError(err.message || "Failed to load analysis results.");
              }
            }
          },
          () => {
            // connection dropped - non-fatal, status polling still works if needed
          }
        );
      } catch (err) {
        setPhase("error");
        setError(err.message || "Recall Space backend is unreachable.");
      }
    },
    [appendLog, handleEvent]
  );

  const reset = useCallback(() => {
    if (closeRef.current) closeRef.current();
    setSessionId(null);
    setPhase("idle");
    setStages(emptyStages());
    setOverallProgress(0);
    setLog([]);
    setResults(null);
    setError(null);
  }, []);

  // Reopen a past session straight from local history - no backend call, so
  // it works even if that session's in-memory backend state is long gone.
  const loadFromHistory = useCallback((entry) => {
    if (closeRef.current) closeRef.current();
    setSessionId(entry.session_id);
    setPhase("completed");
    setStages(emptyStages());
    setOverallProgress(100);
    setLog([]);
    setResults(entry);
    setError(null);
  }, []);

  return { sessionId, phase, stages, overallProgress, log, results, error, run, reset, loadFromHistory };
}
