import EstadoBadge from "./EstadoBadge.jsx";

export default function FieldRow({ label, campo }) {
  const valor = campo?.valor;
  const estado = campo?.estado || "pendiente";
  return (
    <div className="tc-field-row">
      <div className="tc-field-name">{label}</div>
      <div className="tc-field-value">
        <span className={`val ${valor ? "" : "empty"}`}>{valor || "Sin dato"}</span>
        <EstadoBadge estado={estado} />
      </div>
    </div>
  );
}
