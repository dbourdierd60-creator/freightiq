import { useRef, useState } from "react";
import { uploadDocuments } from "../../api.js";

export default function DocumentosTab({ tender, onUpdated }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  async function handleFiles(files) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const { tender: updated } = await uploadDocuments(tender.id, files);
      onUpdated(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="tc-panel">
      <h3>Documentos de Soporte</h3>
      {error && <div className="tc-error">⚠️ {error}</div>}
      <div className="tc-dropzone" onClick={() => fileRef.current?.click()}>
        {uploading ? "Subiendo y extrayendo texto..." : "📎 Click para subir documentos (PDF, DOCX, TXT) — Registro Mercantil, RNC, garantías, fichas técnicas, etc."}
      </div>
      <input
        ref={fileRef}
        type="file"
        multiple
        accept=".pdf,.docx,.txt,.csv"
        style={{ display: "none" }}
        onChange={(e) => handleFiles(e.target.files)}
      />
      {tender.documentos.length === 0 ? (
        <p style={{ color: "var(--dim)", fontSize: 13 }}>Aún no hay documentos cargados.</p>
      ) : (
        tender.documentos.map((d) => (
          <div key={d.id} className="tc-doc-row">
            <div>
              <div>{d.filename}</div>
              {!d.ok && <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 2 }}>{d.error}</div>}
            </div>
            <span className="tc-doc-type">{d.tipoEstimado}</span>
          </div>
        ))
      )}
    </div>
  );
}
