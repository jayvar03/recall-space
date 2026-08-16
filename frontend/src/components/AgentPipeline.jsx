import { AnimatePresence, motion } from "framer-motion";
import { Check, AlertTriangle, Loader2 } from "lucide-react";
import { AGENTS } from "../constants/agents.js";

const NODE_STYLE = {
  pending: "border-border-soft bg-bg-secondary text-text-faint hover:border-border",
  running: "border-status-run bg-status-run/15 text-status-run shadow-[0_0_18px_rgba(91,155,255,0.28)]",
  completed: "border-status-done bg-status-done/15 text-status-done shadow-[0_0_12px_rgba(61,220,151,0.2)]",
  error: "border-status-error bg-status-error/15 text-status-error shadow-[0_0_12px_rgba(255,107,107,0.2)]",
};

function Node({ agent, index, state }) {
  const status = state?.status || "pending";
  const AgentIcon = agent.icon;

  return (
    <div className="relative z-10 flex flex-col items-center gap-2.5">
      <motion.div
        initial={false}
        animate={{
          scale: status === "running" ? [1, 1.05, 1] : 1,
        }}
        transition={{ duration: 1.8, repeat: status === "running" ? Infinity : 0, ease: "easeInOut" }}
        className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 bg-bg-primary transition-all duration-300 ${NODE_STYLE[status]}`}
      >
        {status === "running" && (
          <>
            <motion.span
              className="absolute -inset-2 rounded-full border border-status-run/50"
              animate={{ scale: [1, 1.35, 1], opacity: [0.7, 0, 0.7] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.span
              className="absolute -inset-1 rounded-full border border-status-run/30"
              animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.1, 0.4] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            />
          </>
        )}

        {status === "completed" ? (
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 450, damping: 22 }}
          >
            <Check className="h-4.5 w-4.5" strokeWidth={3} />
          </motion.div>
        ) : status === "error" ? (
          <AlertTriangle className="h-4.5 w-4.5" strokeWidth={2.2} />
        ) : status === "running" ? (
          <div className="relative flex items-center justify-center">
            {AgentIcon ? (
              <AgentIcon className="h-4.5 w-4.5 text-status-run animate-pulse" strokeWidth={2.2} />
            ) : (
              <Loader2 className="h-4.5 w-4.5 animate-spin text-status-run" strokeWidth={2.5} />
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center">
            {AgentIcon ? (
              <AgentIcon className="h-4 w-4 opacity-50 transition-opacity group-hover:opacity-80" strokeWidth={2} />
            ) : (
              <span className="text-[11px] font-semibold">{index + 1}</span>
            )}
          </div>
        )}
      </motion.div>

      <span
        className={`whitespace-nowrap text-[12px] font-medium transition-colors duration-200 ${
          status === "pending"
            ? "text-text-faint"
            : status === "running"
            ? "text-status-run font-semibold"
            : status === "completed"
            ? "text-text-primary"
            : "text-status-error"
        }`}
      >
        {agent.short}
      </span>
    </div>
  );
}

export default function AgentPipeline({ stages }) {
  const completedCount = AGENTS.filter((a) => stages[a.id]?.status === "completed").length;
  const activeCount = AGENTS.filter((a) => stages[a.id]?.status === "running").length;
  const activeAgent = AGENTS.find((a) => stages[a.id]?.status === "running");
  const anyStarted = AGENTS.some((a) => stages[a.id]?.status && stages[a.id].status !== "pending");
  const allCompleted = completedCount === AGENTS.length;

  const fillPct = AGENTS.length > 1 ? (completedCount / (AGENTS.length - 1)) * 100 : 0;

  const ActiveIcon = activeAgent?.icon;

  return (
    <div className="glass-panel rounded-2xl p-6 sm:p-8">
      <div className="mb-8 flex items-center justify-between">
        <h3 className="text-[13px] font-semibold uppercase tracking-widest text-text-faint">
          Agent Pipeline
        </h3>
        {activeCount > 0 ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-status-run/30 bg-status-run/10 px-3 py-1 text-[11.5px] font-medium text-status-runSoft">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-run opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-status-run" />
            </span>
            Working
          </span>
        ) : !anyStarted ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-border-soft bg-panel/40 px-3 py-1 text-[11.5px] font-medium text-text-faint">
            <motion.span
              className="h-1.5 w-1.5 rounded-full bg-text-faint"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
            Waiting to start
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-status-done/30 bg-status-done/10 px-3 py-1 text-[11.5px] font-medium text-status-done">
            <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
            All agents complete
          </span>
        )}
      </div>

      <div className="relative flex items-start justify-between">
        {/* Connector Line Background */}
        <div className="absolute left-[20px] right-[20px] top-[20px] h-[3px] rounded-full bg-border-soft">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-status-done via-status-run to-status-runSoft"
            initial={{ width: 0 }}
            animate={{ width: `${fillPct}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
        {AGENTS.map((agent, i) => (
          <Node key={agent.id} agent={agent} index={i} state={stages[agent.id]} />
        ))}
      </div>

      <div className="mt-8 min-h-[68px]">
        <AnimatePresence mode="wait">
          {activeAgent ? (
            <motion.div
              key={activeAgent.id}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="relative overflow-hidden rounded-xl border border-status-run/35 bg-gradient-to-r from-status-run/[0.12] via-status-run/[0.04] to-transparent p-4"
            >
              <div className="flex items-center gap-3.5">
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-status-run/40 bg-bg-secondary/90 shadow-inner">
                  {ActiveIcon ? (
                    <ActiveIcon className="h-5 w-5 text-status-run animate-pulse" strokeWidth={2.2} />
                  ) : (
                    <Loader2 className="h-5 w-5 animate-spin text-status-run" strokeWidth={2.25} />
                  )}
                  <motion.span
                    className="absolute -inset-1 rounded-xl border border-status-run/30"
                    animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold text-text-primary">{activeAgent.label}</span>
                    <span className="rounded bg-status-run/15 px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-status-run">
                      {activeAgent.code}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[12.5px] text-status-runSoft">
                    {stages[activeAgent.id]?.message || activeAgent.description}
                  </div>
                </div>
                {typeof stages[activeAgent.id]?.progress === "number" && stages[activeAgent.id]?.progress > 0 && (
                  <div className="shrink-0 text-right">
                    <span className="text-[13px] font-semibold text-status-runSoft">
                      {Math.round(stages[activeAgent.id].progress)}%
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          ) : allCompleted ? (
            <motion.div
              key="idle-done"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-3.5 rounded-xl border border-status-done/30 bg-status-done/[0.08] p-4"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-status-done/40 bg-bg-secondary">
                <Check className="h-5 w-5 text-status-done" strokeWidth={2.8} />
              </span>
              <div>
                <div className="text-[14px] font-semibold text-text-primary">Pipeline Finished</div>
                <div className="text-[12.5px] text-status-done">Finalizing analysis &amp; opening results...</div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle-wait"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3 rounded-xl border border-border-soft bg-panel/40 p-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-bg-secondary">
                <span className="flex gap-1">
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="h-1.5 w-1.5 rounded-full bg-text-faint"
                      animate={{ opacity: [0.25, 1, 0.25] }}
                      transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut", delay: d * 0.18 }}
                    />
                  ))}
                </span>
              </span>
              <div className="text-[13px] text-text-faint">Queued - waiting for the pipeline to start...</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
