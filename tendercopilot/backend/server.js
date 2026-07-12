import "dotenv/config";
import express from "express";
import cors from "cors";
import tendersRouter from "./src/routes/tenders.js";

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "tendercopilot-backend", claudeConfigured: Boolean(process.env.ANTHROPIC_API_KEY) });
});

app.use("/api/tenders", tendersRouter);

app.use((err, req, res, next) => {
  if (err?.name === "MulterError" || err?.message?.includes("File too large")) {
    return res.status(400).json({ error: `Error subiendo archivo: ${err.message}` });
  }
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor." });
});

app.listen(PORT, () => {
  console.log(`TenderCopilot backend escuchando en http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("⚠️  ANTHROPIC_API_KEY no configurada — los endpoints de análisis IA fallarán hasta que la configures en .env");
  }
});
