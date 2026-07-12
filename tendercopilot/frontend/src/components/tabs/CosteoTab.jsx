import { useState } from "react";
import { computeCosting } from "../../api.js";

const FIELDS = [
  ["precioVenta", "Precio de venta (ofertado)"],
  ["precioCompra", "Precio de compra"],
  ["flete", "Flete"],
  ["seguro", "Seguro"],
  ["aduanas", "Aduanas"],
  ["impuestos", "Impuestos"],
  ["instalacion", "Instalación"],
  ["capacitacion", "Capacitación"],
  ["servicioTecnico", "Servicio técnico"],
  ["garantia", "Garantía"],
  ["comisiones", "Comisiones"],
  ["costosAdministrativos", "Costos administrativos"],
];

const money = (n) => (n == null ? "—" : `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`);
const pct = (n) => (n == null ? "—" : `${n.toFixed(1)}%`);

export default function CosteoTab({ tender, onUpdated }) {
  const [input, setInput] = useState(tender.costing?.input || {});
  const [result, setResult] = useState(tender.costing || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleCompute() {
    setLoading(true);
    setError(null);
    try {
      const { costing } = await computeCosting(tender.id, input);
      setResult({ input, ...costing });
      onUpdated?.({ costing: { input, ...costing } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="tc-panel">
        <h3>Supuestos de Costeo</h3>
        {error && <div className="tc-error">⚠️ {error}</div>}
        <p style={{ color: "var(--dim)", fontSize: 12, marginBottom: 14 }}>
          Cálculo puramente aritmético a partir de los valores que ingreses — ningún número aquí es generado por IA.
        </p>
        <div className="tc-cost-grid">
          {FIELDS.map(([key, label]) => (
            <div className="tc-field" key={key}>
              <label>{label}</label>
              <input
                className="tc-input"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={input[key] ?? ""}
                onChange={(e) => setInput((s) => ({ ...s, [key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        <button className="tc-btn" onClick={handleCompute} disabled={loading}>
          {loading ? "Calculando..." : "💰 Calcular Escenarios"}
        </button>
      </div>

      {result && (
        <div className="tc-panel">
          <h3>Escenarios</h3>
          <div className="tc-cost-scenarios">
            {["conservador", "probable", "optimista"].map((key) => {
              const e = result.escenarios[key];
              return (
                <div className="tc-scenario-card" key={key}>
                  <div className="tc-scenario-title">{key}</div>
                  <div className="tc-scenario-note">{result.supuestos[key]}</div>
                  <div className="tc-scenario-row"><span>Precio de venta</span><strong>{money(e.precioVenta)}</strong></div>
                  <div className="tc-scenario-row"><span>Costo total</span><strong>{money(e.costoTotal)}</strong></div>
                  <div className="tc-scenario-row"><span>Margen bruto</span><strong>{money(e.margenBruto)} ({pct(e.margenBrutoPct)})</strong></div>
                  <div className="tc-scenario-row"><span>Margen neto</span><strong>{money(e.margenNeto)} ({pct(e.margenNetoPct)})</strong></div>
                  <div className="tc-scenario-row"><span>Capital requerido</span><strong>{money(e.capitalRequerido)}</strong></div>
                  <div className="tc-scenario-roi" style={{ color: e.roi >= 0 ? "var(--green)" : "var(--red)" }}>
                    ROI {pct(e.roi)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
