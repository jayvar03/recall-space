import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles } from "lucide-react";
import { askQuestion } from "../services/api.js";
import Markdown from "./Markdown.jsx";

const SUGGESTIONS = [
  "What were the main decisions?",
  "What action items were assigned?",
  "What topics remain unresolved?",
  "What was the main conclusion?",
];

export default function RagChat({ sessionId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("idle"); // idle | retrieving | generating | error
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, status]);

  async function send(question) {
    const q = (question ?? input).trim();
    if (!q || status === "retrieving" || status === "generating") return;

    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setStatus("retrieving");

    // brief, honest UX beat before the network call resolves - the backend
    // retriever + LLM call genuinely does retrieval then generation.
    setTimeout(() => setStatus((s) => (s === "retrieving" ? "generating" : s)), 500);

    try {
      const { answer } = await askQuestion(sessionId, q);
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
      setStatus("idle");
    } catch (err) {
      const friendly = /not found/i.test(err.message || "")
        ? "This session's knowledge index is no longer available (the backend may have restarted since this session ran). Start a new analysis to chat again."
        : "Unable to retrieve an answer. Please try again.";
      setMessages((prev) => [...prev, { role: "assistant", text: friendly, isError: true }]);
      setStatus("idle");
    }
  }

  return (
    <div className="glass-panel flex h-[560px] flex-col rounded-2xl p-6">
      <div className="mb-4">
        <h3 className="text-[18px] font-medium text-text-primary">Ask your knowledge</h3>
        <p className="text-[13px] text-text-faint">Answers are grounded in the processed transcript.</p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="flex items-start gap-2 rounded-xl border border-border bg-bg-tertiary px-3.5 py-3 text-left text-[13px] text-text-muted transition-colors hover:border-platinum-soft hover:text-text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-platinum/60"
              >
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-text-faint" strokeWidth={1.5} />
                {s}
              </button>
            ))}
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-xl px-4 py-2.5 text-[13.5px] leading-relaxed ${
                  m.role === "user"
                    ? "bg-text-primary text-bg-primary"
                    : m.isError
                    ? "border border-border-soft bg-bg-tertiary text-text-muted"
                    : "border border-border-soft bg-bg-tertiary text-text-primary"
                }`}
              >
                {m.role === "assistant" ? <Markdown content={m.text} /> : m.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {(status === "retrieving" || status === "generating") && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="flex items-center gap-2 rounded-xl border border-border-soft bg-bg-tertiary px-4 py-2.5 text-[12.5px] text-text-faint">
              <motion.span
                className="h-1.5 w-1.5 rounded-full bg-platinum"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              {status === "retrieving" ? "Retrieving context..." : "Generating answer..."}
            </div>
          </motion.div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-bg-tertiary px-3 py-2 focus-within:border-platinum-soft"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about this research..."
          className="flex-1 bg-transparent text-[13.5px] text-text-primary placeholder:text-text-faint focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-text-primary text-bg-primary transition-opacity disabled:opacity-30"
          aria-label="Send question"
        >
          <Send className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </form>
    </div>
  );
}
