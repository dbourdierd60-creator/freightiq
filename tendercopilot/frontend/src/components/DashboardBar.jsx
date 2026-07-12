export default function DashboardBar({ dashboard }) {
  if (!dashboard) return null;
  const {
    cumplimientoDocumental, documentosPendientes, documentosParciales,
    requisitosCriticosFaltantes, diasRestantes, estadoGeneral,
  } = dashboard;

  return (
    <div className="tc-dash-row">
      <div className="tc-dash-card">
        <div className="tc-dash-label">Cumplimiento Documental</div>
        <div className="tc-dash-value" style={{ color: cumplimientoDocumental == null ? "var(--dim)" : cumplimientoDocumental >= 80 ? "var(--green)" : cumplimientoDocumental >= 50 ? "var(--amber)" : "var(--red)" }}>
          {cumplimientoDocumental == null ? "—" : `${cumplimientoDocumental}%`}
        </div>
        <div className="tc-dash-sub">{documentosPendientes} faltantes · {documentosParciales} parciales</div>
      </div>
      <div className="tc-dash-card">
        <div className="tc-dash-label">Requisitos Críticos Faltantes</div>
        <div className="tc-dash-value" style={{ color: requisitosCriticosFaltantes > 0 ? "var(--red)" : "var(--green)" }}>
          {requisitosCriticosFaltantes}
        </div>
        <div className="tc-dash-sub">Criticidad Alta</div>
      </div>
      <div className="tc-dash-card">
        <div className="tc-dash-label">Tiempo Restante</div>
        <div className="tc-dash-value">{diasRestantes == null ? "—" : `${diasRestantes}d`}</div>
        <div className="tc-dash-sub">{dashboard.fechaLimite || "Fecha límite no detectada"}</div>
      </div>
      <div className="tc-dash-card">
        <div className="tc-dash-label">Estado General</div>
        <div className="tc-dash-value" style={{ fontSize: 15, paddingTop: 4 }}>{estadoGeneral}</div>
      </div>
    </div>
  );
}
