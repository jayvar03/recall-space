// Past analysis results, persisted in this browser's localStorage so a
// person can revisit them even after the (in-memory, ephemeral) backend
// session is gone. Chat won't work on a re-opened session once the backend
// has restarted, but every other tab (summary, actions, decisions,
// questions, transcript) is fully self-contained here.

const KEY = "recall-space:history";
const MAX_ENTRIES = 20;

export function getHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveToHistory(results) {
  if (!results?.session_id) return;
  try {
    const existing = getHistory().filter((e) => e.session_id !== results.session_id);
    const entry = { ...results, saved_at: Date.now() };
    const next = [entry, ...existing].slice(0, MAX_ENTRIES);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // localStorage unavailable/full - history is a convenience feature, never fatal
  }
}

export function removeFromHistory(sessionId) {
  try {
    localStorage.setItem(KEY, JSON.stringify(getHistory().filter((e) => e.session_id !== sessionId)));
  } catch {
    // ignore
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
