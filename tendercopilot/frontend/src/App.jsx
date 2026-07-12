import { useEffect, useState, useCallback } from "react";
import { listTenders } from "./api.js";
import HomeScreen from "./components/HomeScreen.jsx";
import Workspace from "./components/Workspace.jsx";

export default function App() {
  const [view, setView] = useState({ screen: "home", tenderId: null });
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { tenders } = await listTenders();
      setTenders(tenders);
    } catch (err) {
      setError(`No se pudo conectar al backend: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  function openTender(id) {
    setView({ screen: "workspace", tenderId: id });
  }

  function backToHome() {
    setView({ screen: "home", tenderId: null });
    refreshHistory();
  }

  return (
    <div className="tc-app">
      <div className="tc-topbar">
        <div className="tc-logo" onClick={backToHome}>
          <div className="tc-logo-mark">📑</div>
          <div className="tc-logo-text">Tender<span>Copilot</span> AI</div>
        </div>
        <div className="tc-topbar-sub">Copiloto de licitaciones — v1.0 (thin slice)</div>
      </div>

      {view.screen === "home" && (
        <HomeScreen tenders={tenders} onOpen={openTender} onCreated={openTender} loading={loading} error={error} />
      )}
      {view.screen === "workspace" && <Workspace tenderId={view.tenderId} onBack={backToHome} />}
    </div>
  );
}
