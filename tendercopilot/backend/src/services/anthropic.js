import Anthropic from "@anthropic-ai/sdk";

const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-4-20250514";

let client = null;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY no está configurada en el backend (.env)");
  }
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

const ESTADO_ENUM = ["encontrado", "inferido", "estimado", "pendiente"];
const ESTADO_DESC =
  "Origen del dato: 'encontrado' si aparece textualmente en el documento, 'inferido' si se dedujo del contexto, " +
  "'estimado' si es una aproximación razonable, 'pendiente' si no se pudo determinar. Nunca inventes un valor: si no hay dato, usa valor null y estado 'pendiente'.";

const campoSchema = (valorType = "string") => ({
  type: "object",
  properties: {
    valor: { type: [valorType, "null"] },
    estado: { type: "string", enum: ESTADO_ENUM, description: ESTADO_DESC },
  },
  required: ["valor", "estado"],
});

const ANALYZE_TOOL = {
  name: "registrar_analisis_pliego",
  description: "Registra la extracción estructurada de un pliego de licitación.",
  input_schema: {
    type: "object",
    properties: {
      numero_proceso: campoSchema(),
      institucion: campoSchema(),
      objeto: campoSchema(),
      presupuesto: campoSchema(),
      moneda: campoSchema(),
      fecha_limite: campoSchema(),
      tiempo_entrega: campoSchema(),
      lugar_entrega: campoSchema(),
      forma_pago: campoSchema(),
      cronograma: {
        type: "array",
        items: {
          type: "object",
          properties: {
            evento: { type: "string" },
            fecha: { type: "string" },
            estado: { type: "string", enum: ESTADO_ENUM },
          },
          required: ["evento", "fecha", "estado"],
        },
      },
      garantias: {
        type: "array",
        items: {
          type: "object",
          properties: {
            tipo: { type: "string" },
            detalle: { type: "string" },
            estado: { type: "string", enum: ESTADO_ENUM },
          },
          required: ["tipo", "detalle", "estado"],
        },
      },
      criterios_evaluacion: {
        type: "array",
        items: {
          type: "object",
          properties: {
            criterio: { type: "string" },
            puntaje_o_peso: { type: "string" },
            estado: { type: "string", enum: ESTADO_ENUM },
          },
          required: ["criterio", "estado"],
        },
      },
      requisitos_obligatorios: {
        type: "array",
        description: "Requisitos cuyo incumplimiento descalifica la oferta.",
        items: {
          type: "object",
          properties: {
            requisito: { type: "string" },
            criticidad: { type: "string", enum: ["Alta", "Media", "Baja"] },
            estado: { type: "string", enum: ESTADO_ENUM },
          },
          required: ["requisito", "criticidad", "estado"],
        },
      },
      requisitos_subsanables: {
        type: "array",
        items: {
          type: "object",
          properties: {
            requisito: { type: "string" },
            estado: { type: "string", enum: ESTADO_ENUM },
          },
          required: ["requisito", "estado"],
        },
      },
      causales_descalificacion: {
        type: "array",
        items: { type: "string" },
      },
      preguntas_respuestas: {
        type: "array",
        items: {
          type: "object",
          properties: { pregunta: { type: "string" }, respuesta: { type: "string" } },
          required: ["pregunta", "respuesta"],
        },
      },
      resumen_ejecutivo: {
        type: "string",
        description: "Resumen ejecutivo de 4-8 líneas basado solo en lo extraído. No inventar datos no presentes en el pliego.",
      },
    },
    required: [
      "numero_proceso", "institucion", "objeto", "presupuesto", "moneda", "fecha_limite",
      "cronograma", "garantias", "criterios_evaluacion", "requisitos_obligatorios",
      "requisitos_subsanables", "causales_descalificacion", "resumen_ejecutivo",
    ],
  },
};

const COMPLIANCE_TOOL = {
  name: "registrar_verificacion_documental",
  description: "Registra el resultado de comparar los requisitos del pliego contra los documentos cargados.",
  input_schema: {
    type: "object",
    properties: {
      verificaciones: {
        type: "array",
        items: {
          type: "object",
          properties: {
            requisito: { type: "string" },
            criticidad: { type: "string", enum: ["Alta", "Media", "Baja"] },
            estado_cumplimiento: {
              type: "string",
              enum: ["Cumple", "Cumple parcialmente", "No encontrado", "No aplica"],
            },
            documento_evidencia: {
              type: ["string", "null"],
              description: "Nombre exacto del archivo cargado que demuestra cumplimiento, o null si no se encontró.",
            },
            justificacion: { type: "string", description: "Motivo breve de la evaluación." },
          },
          required: ["requisito", "criticidad", "estado_cumplimiento", "documento_evidencia", "justificacion"],
        },
      },
      recomendacion: {
        type: "string",
        enum: ["Participar", "Participar después de corregir observaciones", "No participar"],
        description:
          "Nunca recomendar 'Participar' si existe al menos un requisito de criticidad Alta en estado 'No encontrado'.",
      },
      razon_recomendacion: { type: "string" },
    },
    required: ["verificaciones", "recomendacion", "razon_recomendacion"],
  },
};

function firstToolInput(message, toolName) {
  const block = message.content.find((b) => b.type === "tool_use" && b.name === toolName);
  if (!block) throw new Error("El modelo no devolvió el resultado estructurado esperado.");
  return block.input;
}

export async function analyzePliego(pliegoText) {
  const anthropic = getClient();
  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system:
      "Eres el módulo Analizador Inteligente del Pliego de TenderCopilot AI. Extraes datos estructurados de pliegos " +
      "de licitación con precisión absoluta. Nunca inventas información. Cuando un dato no está presente, usas " +
      "valor null y estado 'pendiente'. Distingues siempre entre datos encontrados textualmente, inferidos del " +
      "contexto, estimados, o pendientes. Llama siempre a la herramienta registrar_analisis_pliego con el resultado.",
    tools: [ANALYZE_TOOL],
    tool_choice: { type: "tool", name: ANALYZE_TOOL.name },
    messages: [
      {
        role: "user",
        content: `Analiza el siguiente pliego de licitación y extrae toda la información relevante:\n\n${pliegoText}`,
      },
    ],
  });
  return firstToolInput(message, ANALYZE_TOOL.name);
}

export async function checkCompliance({ requisitos, documentos }) {
  const anthropic = getClient();
  const requisitosBlock = requisitos
    .map((r) => `- [${r.criticidad || "Media"}] ${r.requisito}`)
    .join("\n");
  const documentosBlock = documentos
    .map((d) => `### Documento: ${d.filename} (tipo estimado: ${d.tipoEstimado})\n${d.text || "(sin texto extraído)"}`)
    .join("\n\n");

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system:
      "Eres el módulo Verificador Documental de TenderCopilot AI. Comparas los requisitos de un pliego contra los " +
      "documentos cargados por la empresa. Para cada requisito determinas si Cumple, Cumple parcialmente, No " +
      "encontrado, o No aplica, indicando exactamente qué documento demuestra el cumplimiento. Nunca marques " +
      "'Cumple' sin evidencia textual concreta en los documentos provistos. Nunca recomiendes 'Participar' si hay " +
      "requisitos de criticidad Alta en estado 'No encontrado'. Llama siempre a la herramienta " +
      "registrar_verificacion_documental con el resultado.",
    tools: [COMPLIANCE_TOOL],
    tool_choice: { type: "tool", name: COMPLIANCE_TOOL.name },
    messages: [
      {
        role: "user",
        content:
          `REQUISITOS DEL PLIEGO:\n${requisitosBlock || "(ninguno extraído)"}\n\n` +
          `DOCUMENTOS CARGADOS POR LA EMPRESA:\n\n${documentosBlock || "(ningún documento cargado)"}`,
      },
    ],
  });
  return firstToolInput(message, COMPLIANCE_TOOL.name);
}

export async function generateDrafts(analysis) {
  const anthropic = getClient();
  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system:
      "Eres el módulo Generador Automático de TenderCopilot AI. Redactas borradores editables (resumen ejecutivo y " +
      "carta de presentación) usando EXCLUSIVAMENTE los datos ya extraídos del pliego que se te proveen en JSON. " +
      "Nunca inventes cifras, fechas, nombres de empresa o compromisos. Cuando un campo necesario no esté disponible " +
      "(estado 'pendiente' o valor null), escribe literalmente '[PENDIENTE: <qué falta>]' en ese lugar del texto en " +
      "vez de rellenarlo. Responde solo con el markdown de los dos documentos, sin explicaciones adicionales.",
    messages: [
      {
        role: "user",
        content:
          `Datos extraídos del pliego (JSON):\n${JSON.stringify(analysis, null, 2)}\n\n` +
          "Genera:\n1. ## Resumen Ejecutivo\n2. ## Carta de Presentación (con [PLACEHOLDER: nombre de la empresa oferente] donde corresponda al oferente)",
      },
    ],
  });
  return message.content.map((b) => b.text || "").join("");
}
