export default function BorradoresTab({ tender, drafts, loading, error, onGenerate }) {
  if (!tender.analysis) {
    return (
      <div className="tc-panel">
        <h3>Generador de Documentos</h3>
        <p style={{ color: "var(--muted)", fontSize: 13.5 }}>
          Primero corre el análisis del pliego en la pestaña Resumen para poder generar borradores a partir de esos datos.
        </p>
      </div>
    );
  }

  return (
    <div className="tc-panel">
      <h3>
        Resumen Ejecutivo y Carta de Presentación (borrador)
        {drafts && (
          <button className="tc-btn tc-btn-ghost tc-btn-sm" onClick={onGenerate} disabled={loading}>
            {loading ? "Generando..." : "🔄 Regenerar"}
          </button>
        )}
      </h3>
      {error && <div className="tc-error">⚠️ {error}</div>}
      {!drafts && !loading && (
        <>
          <p style={{ color: "var(--muted)", fontSize: 13.5, marginBottom: 14 }}>
            Genera borradores editables usando únicamente los datos ya extraídos del pliego. Cualquier campo sin
            información suficiente se marca como <code>[PENDIENTE: ...]</code> en vez de inventarse.
          </p>
          <button className="tc-btn" onClick={onGenerate}>📝 Generar Borradores</button>
        </>
      )}
      {loading && <div className="tc-loading"><div className="tc-spinner" />Redactando borradores...</div>}
      {drafts && <div className="tc-draft-box">{drafts}</div>}
    </div>
  );
}
