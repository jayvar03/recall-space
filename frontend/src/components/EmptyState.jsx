import { motion } from "framer-motion";
import { Waypoints } from "lucide-react";

export default function EmptyState({ title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="glass-panel flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-panel">
        <Waypoints className="h-5 w-5 text-text-faint" strokeWidth={1.5} />
      </div>
      <h3 className="text-[16px] font-medium text-text-primary">{title}</h3>
      <p className="mt-1.5 max-w-sm text-[13px] text-text-faint">{subtitle}</p>
    </motion.div>
  );
}


