const LABELS = {
  encontrado: "Encontrado",
  inferido: "Inferido",
  estimado: "Estimado",
  pendiente: "Pendiente",
};

export default function EstadoBadge({ estado }) {
  if (!estado) return null;
  const cls = `tc-badge tc-badge-${estado}`;
  return <span className={cls}>{LABELS[estado] || estado}</span>;
}

export function CumplimientoBadge({ estado }) {
  const map = {
    Cumple: "tc-badge-cumple",
    "Cumple parcialmente": "tc-badge-parcial",
    "No encontrado": "tc-badge-no-encontrado",
    "No aplica": "tc-badge-no-aplica",
  };
  return <span className={`tc-badge ${map[estado] || "tc-badge-no-aplica"}`}>{estado}</span>;
}

export function CriticidadBadge({ criticidad }) {
  const map = { Alta: "tc-badge-alta", Media: "tc-badge-media", Baja: "tc-badge-baja" };
  return <span className={`tc-badge ${map[criticidad] || "tc-badge-media"}`}>{criticidad || "Media"}</span>;
}
