import { motion } from "framer-motion";

export default function ProgressBar({ progress = 0, label }) {
  return (
    <div>
      {label && (
        <div className="mb-2 flex items-center justify-between text-[12px]">
          <span className="text-text-muted">{label}</span>
          <span className="font-medium text-platinum-soft">{Math.round(progress)}%</span>
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border-soft">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${
            progress >= 100 ? "from-status-run to-status-done" : "from-status-run to-status-runSoft"
          }`}
          animate={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
