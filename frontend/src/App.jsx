import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Processing from "./pages/Processing.jsx";
import Results from "./pages/Results.jsx";
import { useAnalysis } from "./hooks/useAnalysis.js";
import { checkHealth } from "./services/api.js";

export default function App() {
  const analysis = useAnalysis();
  const [backendOnline, setBackendOnline] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        await checkHealth();
        if (!cancelled) setBackendOnline(true);
      } catch {
        if (!cancelled) setBackendOnline(false);
      }
    }
    poll();
    const id = setInterval(poll, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const hasActiveSession = analysis.phase === "processing";

  return (
    <div className="flex min-h-screen flex-col bg-bg-primary">
      <Navbar
        backendOnline={backendOnline}
        phase={analysis.phase}
        hasResults={Boolean(analysis.results)}
        onNewAnalysis={analysis.reset}
      />
      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                onStart={analysis.run}
                hasActiveSession={hasActiveSession}
                onOpenHistory={analysis.loadFromHistory}
              />
            }
          />
          <Route path="/processing" element={<Processing analysis={analysis} />} />
          <Route path="/results" element={<Results analysis={analysis} />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
