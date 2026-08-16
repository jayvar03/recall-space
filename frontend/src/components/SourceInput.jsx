import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link2, Upload, Sparkles } from "lucide-react";

const LANGUAGES = [
  { id: "english", label: "English", note: "Whisper" },
  { id: "hinglish", label: "Hinglish", note: "Sarvam AI" },
];

export default function SourceInput({ onStart, disabled }) {
  const [mode, setMode] = useState("url"); // url | upload
  const [url, setUrl] = useState("");
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState("english");
  const fileInputRef = useRef(null);

  const canSubmit = mode === "url" ? url.trim().length > 0 : !!file;

  function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit || disabled) return;
    onStart({ source: mode === "url" ? url.trim() : null, file: mode === "upload" ? file : null, language });
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="glass-panel rounded-2xl p-6 shadow-glow sm:p-8"
    >
      <div className="mb-6 flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-text-faint">
        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
        New analysis
      </div>

      <div className="mb-5 inline-flex rounded-lg border border-border bg-bg-tertiary p-1">
        {[
          { id: "url", label: "YouTube URL", icon: Link2 },
          { id: "upload", label: "Upload file", icon: Upload },
        ].map((tab) => (
          <button
            type="button"
            key={tab.id}
            onClick={() => setMode(tab.id)}
            className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-platinum/60 ${
              mode === tab.id ? "bg-panel text-text-primary" : "text-text-muted hover:text-text-primary"
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" strokeWidth={1.75} />
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "url" ? (
        <label className="block">
          <span className="sr-only">YouTube URL</span>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="w-full rounded-xl border border-border bg-bg-tertiary px-4 py-3.5 text-[15px] text-text-primary placeholder:text-text-faint focus:border-platinum-soft focus:outline-none focus:ring-1 focus:ring-platinum-soft"
          />
        </label>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-bg-tertiary px-4 py-8 text-center transition-colors hover:border-platinum-soft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-platinum/60"
        >
          <Upload className="h-5 w-5 text-text-muted" strokeWidth={1.5} />
          <span className="text-[14px] text-text-primary">
            {file ? file.name : "Click to select an audio or video file"}
          </span>
          <span className="text-[12px] text-text-faint">MP3, WAV, MP4, M4A supported</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,video/*"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </button>
      )}

      <div className="mt-6">
        <span className="mb-2 block text-[11px] font-medium uppercase tracking-widest text-text-faint">
          Language
        </span>
        <div className="flex gap-2">
          {LANGUAGES.map((lng) => (
            <button
              type="button"
              key={lng.id}
              onClick={() => setLanguage(lng.id)}
              className={`flex-1 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-platinum/60 ${
                language === lng.id
                  ? "border-platinum-soft bg-panel"
                  : "border-border bg-bg-tertiary hover:border-border-soft"
              }`}
            >
              <div className="text-[14px] font-medium text-text-primary">{lng.label}</div>
              <div className="text-[12px] text-text-faint">{lng.note}</div>
            </button>
          ))}
        </div>
      </div>

      <motion.button
        type="submit"
        disabled={!canSubmit || disabled}
        whileHover={canSubmit && !disabled ? { y: -1 } : {}}
        whileTap={canSubmit && !disabled ? { scale: 0.98 } : {}}
        className="mt-7 w-full rounded-xl border border-platinum-soft bg-text-primary py-3.5 text-[14px] font-semibold text-bg-primary transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
      >
        Start Analysis
      </motion.button>
    </motion.form>
  );
}
