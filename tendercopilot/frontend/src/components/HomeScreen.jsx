import { useRef, useState } from "react";
import { createTender } from "../api.js";

function NewTenderModal({ onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  async function handleCreate() {
    if (!file) return setError("Selecciona el archivo del pliego.");
    setLoading(true);
    setError(null);
    try {
      const { tender } = await createTender({ title, pliegoFile: file });
      onCreated(tender.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="tc-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="tc-modal">
        <h2>Nueva Licitación</h2>
        {error && <div className="tc-error">⚠️ {error}</div>}
        <div className="tc-field">
          <label>Nombre / referencia (opcional)</label>
          <input className="tc-input" placeholder="ej. Adquisición de camiones MOPC" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="tc-field">
          <label>Pliego de condiciones</label>
          <div className="tc-dropzone" onClick={() => fileRef.current?.click()}>
            {file ? `✅ ${file.name}` : "📎 Click para seleccionar el pliego (PDF, DOCX o TXT)"}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.docx,.txt"
            style={{ display: "none" }}
            onChange={(e) => setFile(e.target.files[0] || null)}
          />
        </div>
        <div className="tc-modal-actions">
          <button className="tc-btn tc-btn-ghost" onClick={onClose} disabled={loading}>Cancelar</button>
          <button className="tc-btn" onClick={handleCreate} disabled={loading}>
            {loading ? "Creando..." : "Crear y Analizar →"}
          </button>
        </div>
      </div>
    </div>
  );
}

const ESTADO_COLOR = {
  "Sin análisis": "var(--dim)",
  "Pliego analizado — falta verificación documental": "var(--blue)",
  "No listo — incumplimientos críticos": "var(--red)",
  "Listo con observaciones": "var(--amber)",
  "Listo para presentar": "var(--green)",
};

export default function HomeScreen({ tenders, onOpen, onCreated, loading, error }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="tc-content">
      <div className="tc-hero">
        <div>
          <h1>Licitaciones</h1>
          <p>
            Carga un pliego y sus documentos de soporte. TenderCopilot extrae los datos clave, verifica el
            cumplimiento documental y te dice si el expediente está listo para presentar.
          </p>
        </div>
        <button className="tc-btn" onClick={() => setShowModal(true)}>+ Nueva Licitación</button>
      </div>

      {error && <div className="tc-error">⚠️ {error}</div>}

      {loading ? (
        <div className="tc-loading"><div className="tc-spinner" />Cargando historial...</div>
      ) : tenders.length === 0 ? (
        <div className="tc-empty">
          <div className="tc-empty-icon">📋</div>
          <div>Aún no has cargado ninguna licitación.</div>
        </div>
      ) : (
        <div className="tc-tender-grid">
          {tenders.map((t) => (
            <div className="tc-tender-card" key={t.id} onClick={() => onOpen(t.id)}>
              <div className="tc-tender-title">{t.title}</div>
              <div className="tc-tender-date">{new Date(t.createdAt).toLocaleDateString()}</div>
              <span className="tc-tender-status" style={{ color: ESTADO_COLOR[t.dashboard?.estadoGeneral] || "var(--dim)", border: `1px solid ${ESTADO_COLOR[t.dashboard?.estadoGeneral] || "var(--dim)"}55`, background: `${ESTADO_COLOR[t.dashboard?.estadoGeneral] || "var(--dim)"}18` }}>
                {t.dashboard?.estadoGeneral || "Sin análisis"}
              </span>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <NewTenderModal
          onClose={() => setShowModal(false)}
          onCreated={(id) => {
            setShowModal(false);
            onCreated(id);
          }}
        />
      )}
    </div>
  );
}
