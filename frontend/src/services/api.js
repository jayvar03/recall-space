// Thin wrapper around the Recall Space FastAPI backend.
// In dev, Vite proxies /api -> http://localhost:8000 (see vite.config.js).

const BASE = "/api";

async function handle(res) {
  if (!res.ok) {
    let detail = "Recall Space backend is unreachable.";
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch (_) {
      // ignore parse errors, keep default message
    }
    throw new Error(detail);
  }
  return res.json();
}

export async function checkHealth() {
  const res = await fetch(`${BASE}/health`);
  return handle(res);
}

export async function startAnalysis(source, language) {
  const res = await fetch(`${BASE}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source, language }),
  });
  return handle(res);
}

export async function startAnalysisUpload(file, language) {
  const form = new FormData();
  form.append("file", file);
  form.append("language", language);
  const res = await fetch(`${BASE}/analyze/upload`, {
    method: "POST",
    body: form,
  });
  return handle(res);
}

export async function getStatus(sessionId) {
  const res = await fetch(`${BASE}/analyze/${sessionId}/status`);
  return handle(res);
}

export async function getResults(sessionId) {
  const res = await fetch(`${BASE}/analyze/${sessionId}/results`);
  return handle(res);
}

export async function askQuestion(sessionId, question) {
  const res = await fetch(`${BASE}/analyze/${sessionId}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  return handle(res);
}

// Opens a real Server-Sent-Events stream of pipeline progress.
// Returns a function to close the stream.
export function subscribeToEvents(sessionId, onEvent, onError) {
  const source = new EventSource(`${BASE}/analyze/${sessionId}/events`);
  source.onmessage = (evt) => {
    try {
      const data = JSON.parse(evt.data);
      onEvent(data);
    } catch (err) {
      // ignore malformed / heartbeat frames
    }
  };
  source.onerror = (err) => {
    if (onError) onError(err);
  };
  return () => source.close();
}
