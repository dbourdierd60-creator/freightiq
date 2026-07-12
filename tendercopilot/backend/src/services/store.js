import { v4 as uuidv4 } from "uuid";

// In-memory store — resets on server restart. A production build would
// swap this for a real database without changing the route contracts below.
const tenders = new Map();

export function createTender({ title }) {
  const id = uuidv4();
  const tender = {
    id,
    title: title || "Licitación sin título",
    createdAt: new Date().toISOString(),
    pliego: null, // { filename, text, truncated, pages }
    documentos: [], // [{ id, filename, tipoEstimado, text, truncated, ok, error }]
    analysis: null, // Module A output
    compliance: null, // Module B output
    costing: null, // Module E output
    drafts: null, // Module F output
    tareas: [], // Module G output
  };
  tenders.set(id, tender);
  return tender;
}

export function getTender(id) {
  return tenders.get(id) || null;
}

export function listTenders() {
  return [...tenders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function updateTender(id, patch) {
  const tender = tenders.get(id);
  if (!tender) return null;
  Object.assign(tender, patch);
  return tender;
}

export function deleteTender(id) {
  return tenders.delete(id);
}

const CRITICIDAD_WEIGHT = { Alta: 3, Media: 2, Baja: 1 };

// Module G-lite: derive follow-up tasks directly from compliance gaps —
// no extra LLM call, purely computed from the Module B verifications.
export function deriveTasks(verificaciones = []) {
  return verificaciones
    .filter((v) => v.estado_cumplimiento === "No encontrado" || v.estado_cumplimiento === "Cumple parcialmente")
    .map((v, i) => ({
      id: `task-${i}`,
      titulo:
        v.estado_cumplimiento === "No encontrado"
          ? `Conseguir/subir documento para: ${v.requisito}`
          : `Completar/corregir documento para: ${v.requisito}`,
      prioridad: v.criticidad || "Media",
      estado: "Pendiente",
      origen: v.requisito,
    }))
    .sort((a, b) => (CRITICIDAD_WEIGHT[b.prioridad] || 0) - (CRITICIDAD_WEIGHT[a.prioridad] || 0));
}

// Module H-lite: aggregate dashboard figures purely from stored data, no LLM.
export function computeDashboard(tender) {
  const verificaciones = tender.compliance?.verificaciones || [];
  const total = verificaciones.length;
  const cumple = verificaciones.filter((v) => v.estado_cumplimiento === "Cumple").length;
  const parcial = verificaciones.filter((v) => v.estado_cumplimiento === "Cumple parcialmente").length;
  const faltante = verificaciones.filter((v) => v.estado_cumplimiento === "No encontrado").length;
  const criticosFaltantes = verificaciones.filter(
    (v) => v.estado_cumplimiento === "No encontrado" && v.criticidad === "Alta"
  ).length;

  const cumplimientoDocumental = total > 0 ? Math.round(((cumple + parcial * 0.5) / total) * 100) : null;

  const fechaLimite = tender.analysis?.fecha_limite?.valor || null;
  let diasRestantes = null;
  if (fechaLimite) {
    const parsed = new Date(fechaLimite);
    if (!Number.isNaN(parsed.getTime())) {
      diasRestantes = Math.ceil((parsed.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    }
  }

  let estadoGeneral = "Sin análisis";
  if (tender.analysis && tender.compliance) {
    estadoGeneral =
      criticosFaltantes > 0
        ? "No listo — incumplimientos críticos"
        : faltante > 0 || parcial > 0
        ? "Listo con observaciones"
        : "Listo para presentar";
  } else if (tender.analysis) {
    estadoGeneral = "Pliego analizado — falta verificación documental";
  }

  return {
    cumplimientoDocumental,
    documentosPendientes: faltante,
    documentosParciales: parcial,
    requisitosCriticosFaltantes: criticosFaltantes,
    totalRequisitos: total,
    diasRestantes,
    fechaLimite,
    estadoGeneral,
  };
}
