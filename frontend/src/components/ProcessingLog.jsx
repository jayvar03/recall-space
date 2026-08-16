import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AGENTS } from "../constants/agents.js";

const LABELS = Object.fromEntries(AGENTS.map((a) => [a.id, a.short]));
LABELS.input = "Input";
LABELS.system = "System";

const DOT = {
  system: "bg-status-done",
  input: "bg-platinum-soft",
};

export default function ProcessingLog({ log }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [log.length]);

  return (
    <div className="glass-panel flex h-full flex-col rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[13px] font-semibold uppercase tracking-widest text-text-faint">
          Processing Log
        </h3>
        {log.length > 0 && (
          <span className="text-[11px] text-text-faint">{log.length} events</span>
        )}
      </div>

      <div className="min-h-[160px] flex-1 space-y-1 overflow-y-auto rounded-lg border border-border-soft bg-bg-secondary/60 p-2">
        {log.length === 0 && (
          <div className="flex h-full items-center justify-center gap-2 py-10 text-[12.5px] text-text-faint">
            <span className="flex gap-0.5">
              {[0, 1, 2].map((d) => (
                <motion.span
                  key={d}
                  className="h-1 w-1 rounded-full bg-text-faint"
                  animate={{ opacity: [0.25, 1, 0.25] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut", delay: d * 0.18 }}
                />
              ))}
            </span>
            Awaiting first event...
          </div>
        )}
        <AnimatePresence initial={false}>
          {log.map((entry, i) => (
            <motion.div
              key={`${entry.ts}-${i}`}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-start gap-2 rounded-md px-2 py-1.5 text-[12.5px] leading-relaxed hover:bg-panel/50"
            >
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${DOT[entry.stage] || "bg-status-run/70"}`} />
              <span className="min-w-0">
                <span className="mr-1.5 font-medium text-text-muted">
                  {LABELS[entry.stage] || entry.stage}
                </span>
                <span className="text-text-faint">{entry.message}</span>
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={endRef} />
      </div>
    </div>
  );
}
