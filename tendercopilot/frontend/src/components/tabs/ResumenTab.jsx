import FieldRow from "../FieldRow.jsx";
import EstadoBadge from "../EstadoBadge.jsx";
import { CriticidadBadge } from "../EstadoBadge.jsx";

export default function ResumenTab({ tender, analysis, loading, error, onAnalyze }) {
  if (!analysis) {
    return (
      <div className="tc-panel">
        <h3>Análisis del Pliego</h3>
        {error && <div className="tc-error">⚠️ {error}</div>}
        {loading ? (
          <div className="tc-loading"><div className="tc-spinner" />Analizando el pliego con IA...</div>
        ) : (
          <>
            <p style={{ color: "var(--muted)", fontSize: 13.5, marginBottom: 14 }}>
              Aún no se ha analizado el pliego. Esto extrae número de proceso, institución, objeto, presupuesto,
              cronograma, garantías, criterios de evaluación y requisitos obligatorios.
            </p>
            <button className="tc-btn" onClick={onAnalyze} disabled={!tender?.pliego?.ok}>
              🔎 Analizar Pliego
            </button>
            {!tender?.pliego?.ok && (
              <div className="tc-error" style={{ marginTop: 12 }}>
                No se pudo extraer texto del pliego cargado{tender?.pliego ? `: ${tender.pliego.error || ""}` : ""}.
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="tc-panel">
        <h3>
          Resumen Ejecutivo
          <button className="tc-btn tc-btn-ghost tc-btn-sm" onClick={onAnalyze} disabled={loading}>
            {loading ? "Re-analizando..." : "🔄 Re-analizar"}
          </button>
        </h3>
        <div className="tc-summary-box">{analysis.resumen_ejecutivo}</div>
      </div>

      <div className="tc-panel">
        <h3>Datos Generales</h3>
        <FieldRow label="Número de proceso" campo={analysis.numero_proceso} />
        <FieldRow label="Institución" campo={analysis.institucion} />
        <FieldRow label="Objeto" campo={analysis.objeto} />
        <FieldRow label="Presupuesto" campo={analysis.presupuesto} />
        <FieldRow label="Moneda" campo={analysis.moneda} />
        <FieldRow label="Fecha límite" campo={analysis.fecha_limite} />
        <FieldRow label="Tiempo de entrega" campo={analysis.tiempo_entrega} />
        <FieldRow label="Lugar de entrega" campo={analysis.lugar_entrega} />
        <FieldRow label="Forma de pago" campo={analysis.forma_pago} />
      </div>

      {analysis.cronograma?.length > 0 && (
        <div className="tc-panel">
          <h3>Cronograma</h3>
          {analysis.cronograma.map((c, i) => (
            <div key={i} className="tc-field-row">
              <div className="tc-field-name">{c.evento}</div>
              <div className="tc-field-value">
                <span className="val">{c.fecha}</span>
                <EstadoBadge estado={c.estado} />
              </div>
            </div>
          ))}
        </div>
      )}

      {analysis.garantias?.length > 0 && (
        <div className="tc-panel">
          <h3>Garantías</h3>
          {analysis.garantias.map((g, i) => (
            <div key={i} className="tc-field-row">
              <div className="tc-field-name">{g.tipo}</div>
              <div className="tc-field-value">
                <span className="val">{g.detalle}</span>
                <EstadoBadge estado={g.estado} />
              </div>
            </div>
          ))}
        </div>
      )}

      {analysis.criterios_evaluacion?.length > 0 && (
        <div className="tc-panel">
          <h3>Criterios de Evaluación</h3>
          {analysis.criterios_evaluacion.map((c, i) => (
            <div key={i} className="tc-field-row">
              <div className="tc-field-name">{c.criterio}</div>
              <div className="tc-field-value">
                <span className="val">{c.puntaje_o_peso || "—"}</span>
                <EstadoBadge estado={c.estado} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="tc-panel">
        <h3>Requisitos Obligatorios</h3>
        {analysis.requisitos_obligatorios?.length ? (
          analysis.requisitos_obligatorios.map((r, i) => (
            <div key={i} className="tc-field-row">
              <div className="tc-field-name" style={{ minWidth: 0, flex: 1 }}>{r.requisito}</div>
              <div className="tc-field-value" style={{ flex: "0 0 auto" }}>
                <CriticidadBadge criticidad={r.criticidad} />
                <EstadoBadge estado={r.estado} />
              </div>
            </div>
          ))
        ) : (
          <p style={{ color: "var(--dim)", fontSize: 13 }}>No se identificaron requisitos obligatorios explícitos.</p>
        )}
      </div>

      {analysis.requisitos_subsanables?.length > 0 && (
        <div className="tc-panel">
          <h3>Requisitos Subsanables</h3>
          {analysis.requisitos_subsanables.map((r, i) => (
            <div key={i} className="tc-field-row">
              <div className="tc-field-name" style={{ minWidth: 0, flex: 1 }}>{r.requisito}</div>
              <EstadoBadge estado={r.estado} />
            </div>
          ))}
        </div>
      )}

      {analysis.causales_descalificacion?.length > 0 && (
        <div className="tc-panel">
          <h3>Causales de Descalificación</h3>
          {analysis.causales_descalificacion.map((c, i) => (
            <div key={i} className="tc-list-item">⚠️ {c}</div>
          ))}
        </div>
      )}

      {analysis.preguntas_respuestas?.length > 0 && (
        <div className="tc-panel">
          <h3>Preguntas y Respuestas</h3>
          {analysis.preguntas_respuestas.map((p, i) => (
            <div key={i} className="tc-list-item">
              <strong>P:</strong> {p.pregunta}
              <br />
              <strong>R:</strong> {p.respuesta}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
