import { CumplimientoBadge, CriticidadBadge } from "../EstadoBadge.jsx";

const RECO_CLASS = {
  Participar: "tc-reco-participar",
  "Participar después de corregir observaciones": "tc-reco-observaciones",
  "No participar": "tc-reco-no",
};
const RECO_ICON = {
  Participar: "✅",
  "Participar después de corregir observaciones": "⚠️",
  "No participar": "⛔",
};

export default function CumplimientoTab({ tender, compliance, tareas, loading, error, onCheck }) {
  if (!tender.analysis) {
    return (
      <div className="tc-panel">
        <h3>Verificación Documental</h3>
        <p style={{ color: "var(--muted)", fontSize: 13.5 }}>
          Primero corre el análisis del pliego en la pestaña Resumen — la verificación compara los requisitos
          extraídos contra los documentos que subas.
        </p>
      </div>
    );
  }

  if (!compliance) {
    return (
      <div className="tc-panel">
        <h3>Verificación Documental</h3>
        {error && <div className="tc-error">⚠️ {error}</div>}
        {loading ? (
          <div className="tc-loading"><div className="tc-spinner" />Comparando requisitos contra documentos cargados...</div>
        ) : (
          <>
            <p style={{ color: "var(--muted)", fontSize: 13.5, marginBottom: 14 }}>
              Compara cada requisito obligatorio/subsanable del pliego contra los {tender.documentos.filter(d => d.ok).length} documento(s)
              cargados y muestra qué falta.
            </p>
            <button className="tc-btn" onClick={onCheck}>🧾 Verificar Cumplimiento</button>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <div className={`tc-reco-box ${RECO_CLASS[compliance.recomendacion] || ""}`}>
        <div style={{ fontSize: 26 }}>{RECO_ICON[compliance.recomendacion] || "ℹ️"}</div>
        <div>
          <div className="tc-reco-title">{compliance.recomendacion}</div>
          <div className="tc-reco-text">{compliance.razon_recomendacion}</div>
        </div>
      </div>

      <div className="tc-panel">
        <h3>
          Cumplimiento por Requisito
          <button className="tc-btn tc-btn-ghost tc-btn-sm" onClick={onCheck} disabled={loading}>
            {loading ? "Re-verificando..." : "🔄 Re-verificar"}
          </button>
        </h3>
        <table className="tc-table">
          <thead>
            <tr>
              <th>Requisito</th>
              <th>Criticidad</th>
              <th>Estado</th>
              <th>Evidencia</th>
            </tr>
          </thead>
          <tbody>
            {compliance.verificaciones.map((v, i) => (
              <tr key={i}>
                <td>
                  {v.requisito}
                  <div style={{ color: "var(--dim)", fontSize: 11.5, marginTop: 3 }}>{v.justificacion}</div>
                </td>
                <td><CriticidadBadge criticidad={v.criticidad} /></td>
                <td><CumplimientoBadge estado={v.estado_cumplimiento} /></td>
                <td>{v.documento_evidencia || <span style={{ color: "var(--dim)" }}>—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="tc-panel">
        <h3>Tareas Pendientes</h3>
        {tareas?.length ? (
          tareas.map((t) => (
            <div key={t.id} className="tc-task-row">
              <span>{t.titulo}</span>
              <CriticidadBadge criticidad={t.prioridad} />
            </div>
          ))
        ) : (
          <p style={{ color: "var(--dim)", fontSize: 13 }}>Sin tareas pendientes — todos los requisitos revisados cumplen.</p>
        )}
      </div>
    </>
  );
}
