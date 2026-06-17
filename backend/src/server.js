import "./observability/otel.js";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import path from "node:path";
import { tracingMiddleware } from "./middleware/tracing.js";
import { ensureDatabaseAndSchema } from "./db/bootstrap.js";
import { checkDatabase } from "./db/pool.js";
import { getMetricsSnapshot, getPrometheusMetrics, logError, observabilityMiddleware } from "./middleware/observability.js";
import routes from "./routes/index.js";

//# carrega variáveis do backend/.env quando rodar via npm no diretório backend
dotenv.config();

const app = express();
const port = process.env.PORT || 3333;
const uploadDir = process.env.UPLOAD_DIR || "uploads";

app.use(tracingMiddleware);
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(path.resolve(uploadDir)));
app.use(observabilityMiddleware);

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    project: "PetConecta API",
    database: "postgresql-local",
    observability: {
      metrics: "/metrics",
      jsonMetrics: "/api/observability/metrics",
      recentLogs: "/api/observability/logs",
      businessMetrics: "/api/observability/business",
      businessEvents: "/api/observability/events",
    },
  });
});

app.get("/ready", async (_req, res) => {
  try {
    const database = await checkDatabase();
    res.json({ ready: true, database });
  } catch (error) {
    res.status(503).json({ ready: false, database: { ok: false, message: error.message } });
  }
});

app.get("/metrics", (_req, res) => {
  res.setHeader("Content-Type", "text/plain; version=0.0.4; charset=utf-8");
  res.send(getPrometheusMetrics());
});

app.get("/metrics.json", (_req, res) => {
  res.json(getMetricsSnapshot());
});

app.use("/api", routes);

app.use((req, res) => {
  res.status(404).json({ message: "Rota não encontrada.", trace_id: req.traceId });
});

app.use((error, req, res, _next) => {
  logError(error, req);
  res.status(error.status || 500).json({
    message: error.message || "Erro interno do servidor.",
    trace_id: req.traceId,
  });
});

async function start() {
  try {
    await ensureDatabaseAndSchema();

    app.listen(port, () => {
      console.log(`PetConecta API rodando em http://localhost:${port}`);
      console.log("Banco: PostgreSQL local");
      console.log("Monitoramento: OpenTelemetry ativo no backend; health em /health e readiness em /ready");
    });
  } catch (error) {
    console.error("Não foi possível iniciar a API porque o banco não ficou pronto:", error.message);
    console.error("Confira se o Docker/PostgreSQL está rodando e se o backend/.env está correto.");
    process.exit(1);
  }
}

start();
