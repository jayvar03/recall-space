import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

function Logomark() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0">
      <rect width="32" height="32" rx="8" fill="#1c1c1e" />
      <circle cx="9" cy="9" r="2.4" fill="#c7c7cc" />
      <circle cx="23" cy="9" r="2.4" fill="#c7c7cc" />
      <circle cx="9" cy="23" r="2.4" fill="#c7c7cc" />
      <circle cx="23" cy="23" r="2.4" fill="#c7c7cc" />
      <circle cx="16" cy="16" r="3.6" fill="#ffffff" />
      <g stroke="#c7c7cc" strokeWidth="1.4" strokeLinecap="round">
        <line x1="11" y1="11" x2="13.4" y2="13.4" />
        <line x1="21" y1="11" x2="18.6" y2="13.4" />
        <line x1="11" y1="21" x2="13.4" y2="18.6" />
        <line x1="21" y1="21" x2="18.6" y2="18.6" />
      </g>
    </svg>
  );
}

export default function Navbar({ backendOnline, phase, hasResults, onNewAnalysis }) {
  const location = useLocation();
  const navigate = useNavigate();

  const NAV_ITEMS = [
    { label: "Workspace", to: "/", enabled: true },
    { label: "Processing", to: "/processing", enabled: phase === "processing" },
    { label: "Results", to: "/results", enabled: hasResults },
  ];

  function handleNew() {
    onNewAnalysis?.();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-soft bg-bg-primary/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Recall Space home">
          <Logomark />
          <span className="text-[15px] font-semibold tracking-tight text-text-primary">
            Recall Space
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.label}
                to={item.enabled ? item.to : location.pathname}
                aria-disabled={!item.enabled}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-[13px] font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-platinum/60 ${
                  isActive
                    ? "bg-panel text-text-primary"
                    : item.enabled
                    ? "text-text-muted hover:bg-panel/60 hover:text-text-primary"
                    : "cursor-not-allowed text-text-faint/60"
                }`}
                onClick={(e) => {
                  if (!item.enabled) e.preventDefault();
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-border bg-panel/60 px-3 py-1.5 sm:flex">
            <motion.span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: backendOnline ? "#3ddc97" : "#ff6b6b" }}
              animate={backendOnline ? { opacity: [1, 0.4, 1] } : { opacity: 0.5 }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="text-[11px] font-medium text-text-muted">
              {backendOnline ? "Backend online" : "Backend offline"}
            </span>
          </div>

          <button
            onClick={handleNew}
            disabled={phase === "processing"}
            className="flex items-center gap-1.5 rounded-full border border-border bg-panel px-3 py-1.5 text-[12px] font-medium text-text-primary transition-colors hover:border-platinum-soft disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-platinum/60"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">New analysis</span>
          </button>
        </div>
      </div>
    </header>
  );
}

