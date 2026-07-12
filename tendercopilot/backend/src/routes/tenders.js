import { Router } from "express";
import multer from "multer";
import { extractText, guessDocType } from "../services/documentParser.js";
import { analyzePliego, checkCompliance, generateDrafts } from "../services/anthropic.js";
import { computeCosting } from "../services/costing.js";
import {
  createTender,
  getTender,
  listTenders,
  updateTender,
  deriveTasks,
  computeDashboard,
} from "../services/store.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
const router = Router();

function notFound(res, id) {
  return res.status(404).json({ error: `No se encontró la licitación ${id}` });
}

function tenderSummary(tender) {
  const { pliego, documentos, ...rest } = tender;
  return {
    ...rest,
    pliego: pliego ? { filename: pliego.filename, pages: pliego.pages, ok: pliego.ok } : null,
    documentos: documentos.map((d) => ({
      id: d.id,
      filename: d.filename,
      tipoEstimado: d.tipoEstimado,
      ok: d.ok,
      error: d.error,
    })),
    dashboard: computeDashboard(tender),
  };
}

router.get("/", (req, res) => {
  res.json({ tenders: listTenders().map(tenderSummary) });
});

router.get("/:id", (req, res) => {
  const tender = getTender(req.params.id);
  if (!tender) return notFound(res, req.params.id);
  res.json({ tender: tenderSummary(tender), analysis: tender.analysis, compliance: tender.compliance });
});

router.post("/", upload.single("pliego"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Falta el archivo del pliego (campo 'pliego')." });
    const tender = createTender({ title: req.body.title });
    const extracted = await extractText(req.file);
    updateTender(tender.id, {
      pliego: { filename: req.file.originalname, ...extracted },
    });
    res.status(201).json({ tender: tenderSummary(getTender(tender.id)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/:id/documents", upload.array("documents", 15), async (req, res) => {
  try {
    const tender = getTender(req.params.id);
    if (!tender) return notFound(res, req.params.id);
    if (!req.files?.length) return res.status(400).json({ error: "No se recibieron archivos (campo 'documents')." });

    const nuevos = [];
    for (const file of req.files) {
      const extracted = await extractText(file);
      nuevos.push({
        id: `${Date.now()}-${nuevos.length}-${Math.random().toString(36).slice(2, 7)}`,
        filename: file.originalname,
        tipoEstimado: guessDocType(file.originalname),
        ...extracted,
      });
    }
    updateTender(tender.id, { documentos: [...tender.documentos, ...nuevos] });
    res.status(201).json({ tender: tenderSummary(getTender(tender.id)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/:id/analyze", async (req, res) => {
  try {
    const tender = getTender(req.params.id);
    if (!tender) return notFound(res, req.params.id);
    if (!tender.pliego?.ok || !tender.pliego.text) {
      return res.status(400).json({ error: "No hay texto extraído del pliego para analizar." });
    }
    const analysis = await analyzePliego(tender.pliego.text);
    updateTender(tender.id, { analysis });
    res.json({ analysis, dashboard: computeDashboard(getTender(tender.id)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/:id/compliance", async (req, res) => {
  try {
    const tender = getTender(req.params.id);
    if (!tender) return notFound(res, req.params.id);
    if (!tender.analysis) {
      return res.status(400).json({ error: "Corre primero el análisis del pliego (Módulo A)." });
    }
    const obligatorios = (tender.analysis.requisitos_obligatorios || []).map((r) => ({
      requisito: r.requisito,
      criticidad: r.criticidad || "Media",
    }));
    const subsanables = (tender.analysis.requisitos_subsanables || []).map((r) => ({
      requisito: `${r.requisito} (subsanable)`,
      criticidad: "Baja",
    }));
    const requisitos = [...obligatorios, ...subsanables];

    const documentos = tender.documentos.filter((d) => d.ok).map((d) => ({
      filename: d.filename,
      tipoEstimado: d.tipoEstimado,
      text: d.text,
    }));

    const compliance = await checkCompliance({ requisitos, documentos });
    const tareas = deriveTasks(compliance.verificaciones);
    updateTender(tender.id, { compliance, tareas });
    res.json({ compliance, tareas, dashboard: computeDashboard(getTender(tender.id)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/:id/costing", (req, res) => {
  const tender = getTender(req.params.id);
  if (!tender) return notFound(res, req.params.id);
  const costing = computeCosting(req.body || {});
  updateTender(tender.id, { costing: { input: req.body, ...costing } });
  res.json({ costing });
});

router.post("/:id/drafts", async (req, res) => {
  try {
    const tender = getTender(req.params.id);
    if (!tender) return notFound(res, req.params.id);
    if (!tender.analysis) {
      return res.status(400).json({ error: "Corre primero el análisis del pliego (Módulo A)." });
    }
    const markdown = await generateDrafts(tender.analysis);
    updateTender(tender.id, { drafts: markdown });
    res.json({ drafts: markdown });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
