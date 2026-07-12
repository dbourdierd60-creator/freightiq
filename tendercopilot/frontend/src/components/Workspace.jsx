import { useEffect, useState } from "react";
import { getTender, analyzePliego, checkCompliance, generateDrafts } from "../api.js";
import DashboardBar from "./DashboardBar.jsx";
import ResumenTab from "./tabs/ResumenTab.jsx";
import DocumentosTab from "./tabs/DocumentosTab.jsx";
import CumplimientoTab from "./tabs/CumplimientoTab.jsx";
import CosteoTab from "./tabs/CosteoTab.jsx";
import BorradoresTab from "./tabs/BorradoresTab.jsx";

const TABS = [
  ["resumen", "📋 Resumen"],
  ["documentos", "📎 Documentos"],
  ["cumplimiento", "✅ Cumplimiento"],
  ["costeo", "💰 Costeo"],
  ["borradores", "📝 Borradores"],
];

export default function Workspace({ tenderId, onBack }) {
  const [tender, setTender] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [compliance, setCompliance] = useState(null);
  const [tareas, setTareas] = useState([]);
  const [drafts, setDrafts] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [tab, setTab] = useState("resumen");
  const [loadError, setLoadError] = useState(null);
  const [busy, setBusy] = useState(null); // 'analyze' | 'compliance' | 'drafts' | null
  const [actionError, setActionError] = useState(null);

  async function refresh() {
    try {
      const data = await getTender(tenderId);
      setTender(data.tender);
      setAnalysis(data.analysis);
      setCompliance(data.compliance);
      setTareas(data.tender.tareas || []);
      setDrafts(data.tender.drafts);
      setDashboard(data.tender.dashboard);
    } catch (err) {
      setLoadError(err.message);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenderId]);

  async function handleAnalyze() {
    setBusy("analyze");
    setActionError(null);
    try {
      const { analysis, dashboard } = await analyzePliego(tenderId);
      setAnalysis(analysis);
      setDashboard(dashboard);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(null);
    }
  }

  async function handleCompliance() {
    setBusy("compliance");
    setActionError(null);
    try {
      const { compliance, tareas, dashboard } = await checkCompliance(tenderId);
      setCompliance(compliance);
      setTareas(tareas);
      setDashboard(dashboard);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(null);
    }
  }

  async function handleDrafts() {
    setBusy("drafts");
    setActionError(null);
    try {
      const { drafts } = await generateDrafts(tenderId);
      setDrafts(drafts);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(null);
    }
  }

  if (loadError) {
    return (
      <div className="tc-content">
        <div className="tc-error">⚠️ {loadError}</div>
        <button className="tc-btn tc-btn-ghost" onClick={onBack}>← Volver</button>
      </div>
    );
  }

  if (!tender) {
    return (
      <div className="tc-content">
        <div className="tc-loading"><div className="tc-spinner" />Cargando licitación...</div>
      </div>
    );
  }

  return (
    <div className="tc-content">
      <span className="tc-back" onClick={onBack}>← Todas las licitaciones</span>
      <div className="tc-ws-header">
        <div>
          <div className="tc-ws-title">{tender.title}</div>
        </div>
      </div>

      <DashboardBar dashboard={dashboard} />

      <div className="tc-tabs">
        {TABS.map(([key, label]) => (
          <button key={key} className={`tc-tab ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "resumen" && (
        <ResumenTab tender={tender} analysis={analysis} loading={busy === "analyze"} error={actionError} onAnalyze={handleAnalyze} />
      )}
      {tab === "documentos" && (
        <DocumentosTab tender={tender} onUpdated={(t) => setTender(t)} />
      )}
      {tab === "cumplimiento" && (
        <CumplimientoTab tender={tender} compliance={compliance} tareas={tareas} loading={busy === "compliance"} error={actionError} onCheck={handleCompliance} />
      )}
      {tab === "costeo" && (
        <CosteoTab tender={tender} onUpdated={(patch) => setTender((t) => ({ ...t, ...patch }))} />
      )}
      {tab === "borradores" && (
        <BorradoresTab tender={tender} drafts={drafts} loading={busy === "drafts"} error={actionError} onGenerate={handleDrafts} />
      )}
    </div>
  );
}
