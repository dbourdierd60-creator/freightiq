import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";

const MAX_CHARS = 60000; // keep prompt payloads bounded per document

function truncate(text) {
  if (text.length <= MAX_CHARS) return { text, truncated: false };
  return { text: text.slice(0, MAX_CHARS), truncated: true };
}

// Heuristic doc-type classifier by filename, used as a fallback hint for the
// LLM compliance step. Never presented to the user as a confirmed fact.
const TYPE_HINTS = [
  [/pliego|bases|licitacion|rfp|itb/i, "Pliego"],
  [/anexo/i, "Anexo"],
  [/formulario/i, "Formulario"],
  [/contrato/i, "Contrato"],
  [/catalogo/i, "Catálogo"],
  [/ficha.?tecnica|datasheet|spec/i, "Ficha técnica"],
  [/carta.*fabricante|manufacturer.*letter/i, "Carta del fabricante"],
  [/garantia/i, "Garantía"],
  [/registro.?mercantil/i, "Registro Mercantil"],
  [/rpe/i, "RPE"],
  [/rnc/i, "RNC"],
  [/dgii/i, "DGII"],
  [/estado.?financ|balance/i, "Estados financieros"],
  [/iso/i, "ISO"],
  [/fda/i, "FDA"],
  [/\bce\b|marcado.?ce/i, "CE"],
  [/declaracion.?jurada/i, "Declaración Jurada"],
  [/poder/i, "Poder"],
  [/cotizacion|quote/i, "Cotización"],
  [/factura.?proforma|proforma/i, "Factura Proforma"],
  [/manual/i, "Manual"],
];

export function guessDocType(filename) {
  for (const [re, type] of TYPE_HINTS) {
    if (re.test(filename)) return type;
  }
  return "Sin clasificar";
}

export async function extractText(file) {
  const { originalname, mimetype, buffer } = file;
  try {
    if (mimetype === "application/pdf" || /\.pdf$/i.test(originalname)) {
      const data = await pdfParse(buffer);
      return { ...truncate(data.text || ""), pages: data.numpages, ok: true };
    }
    if (
      mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      /\.docx$/i.test(originalname)
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return { ...truncate(result.value || ""), ok: true };
    }
    if (mimetype.startsWith("text/") || /\.(txt|csv)$/i.test(originalname)) {
      return { ...truncate(buffer.toString("utf-8")), ok: true };
    }
    if (/\.(png|jpg|jpeg)$/i.test(originalname) || mimetype.startsWith("image/")) {
      return {
        text: "",
        truncated: false,
        ok: false,
        error: "OCR de imágenes escaneadas aún no está implementado. Sube el documento en PDF o Word con texto seleccionable.",
      };
    }
    return {
      text: "",
      truncated: false,
      ok: false,
      error: `Formato no soportado todavía: ${mimetype || originalname}`,
    };
  } catch (err) {
    return { text: "", truncated: false, ok: false, error: `Error leyendo el archivo: ${err.message}` };
  }
}
