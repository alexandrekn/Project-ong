import { randomUUID } from "node:crypto";

const MAX_RECENT_LOGS = 120;
const startedAt = new Date();
const metrics = {
  startedAt: startedAt.toISOString(),
  totalRequests: 0,
  totalErrors: 0,
  totalDurationMs: 0,
  statusCodes: {},
  routes: new Map(),
  recentLogs: [],
};

function nowIso() {
  return new Date().toISOString();
}

function addRecentLog(entry) {
  metrics.recentLogs.unshift(entry);
  if (metrics.recentLogs.length > MAX_RECENT_LOGS) metrics.recentLogs.pop();
}

function getRouteLabel(req) {
  const path = req.route?.path ? `${req.baseUrl}${req.route.path}` : req.originalUrl.split("?")[0];
  return `${req.method} ${path}`.replace(/\/+/g, "/");
}

export function addLog(level, message, meta = {}) {
  const entry = {
    timestamp: nowIso(),
    level,
    message,
    ...meta,
  };

  addRecentLog(entry);
  const output = JSON.stringify(entry);
  if (level === "error") console.error(output);
  else if (level === "warn") console.warn(output);
  else console.info(output);
}

export function observabilityMiddleware(req, res, next) {
  const start = process.hrtime.bigint();
  const traceId = req.get("x-request-id") || randomUUID();

  req.traceId = traceId;
  res.setHeader("X-Request-Id", traceId);

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    const route = getRouteLabel(req);
    const statusCode = String(res.statusCode);
    const isError = res.statusCode >= 500;

    metrics.totalRequests += 1;
    metrics.totalDurationMs += durationMs;
    metrics.statusCodes[statusCode] = (metrics.statusCodes[statusCode] || 0) + 1;
    if (isError) metrics.totalErrors += 1;

    const currentRoute = metrics.routes.get(route) || {
      route,
      requests: 0,
      errors: 0,
      totalDurationMs: 0,
      maxDurationMs: 0,
    };

    currentRoute.requests += 1;
    currentRoute.totalDurationMs += durationMs;
    currentRoute.maxDurationMs = Math.max(currentRoute.maxDurationMs, durationMs);
    if (isError) currentRoute.errors += 1;
    metrics.routes.set(route, currentRoute);

    addLog(isError ? "error" : "info", "http_request", {
      trace_id: traceId,
      method: req.method,
      path: req.originalUrl,
      route,
      status_code: res.statusCode,
      duration_ms: Number(durationMs.toFixed(2)),
      ip: req.ip,
      user_agent: req.get("user-agent") || null,
    });
  });

  next();
}

export function logError(error, req) {
  addLog("error", "unhandled_error", {
    trace_id: req?.traceId,
    method: req?.method,
    path: req?.originalUrl,
    status: error.status || 500,
    error_name: error.name,
    error_message: error.message,
    stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
  });
}

export function getMetricsSnapshot() {
  const uptimeSeconds = Math.round((Date.now() - startedAt.getTime()) / 1000);
  const memory = process.memoryUsage();
  const cpu = process.cpuUsage();
  const routes = Array.from(metrics.routes.values()).map((item) => ({
    ...item,
    avgDurationMs: item.requests ? Number((item.totalDurationMs / item.requests).toFixed(2)) : 0,
    maxDurationMs: Number(item.maxDurationMs.toFixed(2)),
    totalDurationMs: Number(item.totalDurationMs.toFixed(2)),
  }));

  return {
    service: "petconecta-api",
    startedAt: metrics.startedAt,
    uptimeSeconds,
    totalRequests: metrics.totalRequests,
    totalErrors: metrics.totalErrors,
    errorRate: metrics.totalRequests ? Number((metrics.totalErrors / metrics.totalRequests).toFixed(4)) : 0,
    avgDurationMs: metrics.totalRequests ? Number((metrics.totalDurationMs / metrics.totalRequests).toFixed(2)) : 0,
    statusCodes: metrics.statusCodes,
    routes,
    process: {
      memory: {
        rssBytes: memory.rss,
        heapUsedBytes: memory.heapUsed,
        heapTotalBytes: memory.heapTotal,
        externalBytes: memory.external,
      },
      cpu: {
        userMicroseconds: cpu.user,
        systemMicroseconds: cpu.system,
      },
      nodeVersion: process.version,
      pid: process.pid,
    },
    recentLogs: metrics.recentLogs.slice(0, 30),
  };
}

export function getPrometheusMetrics() {
  const snapshot = getMetricsSnapshot();
  const lines = [
    "# HELP petconecta_api_uptime_seconds Tempo de execução da API em segundos.",
    "# TYPE petconecta_api_uptime_seconds gauge",
    `petconecta_api_uptime_seconds ${snapshot.uptimeSeconds}`,
    "# HELP petconecta_api_requests_total Total de requisições HTTP recebidas.",
    "# TYPE petconecta_api_requests_total counter",
    `petconecta_api_requests_total ${snapshot.totalRequests}`,
    "# HELP petconecta_api_errors_total Total de respostas HTTP 5xx.",
    "# TYPE petconecta_api_errors_total counter",
    `petconecta_api_errors_total ${snapshot.totalErrors}`,
    "# HELP petconecta_api_avg_duration_ms Duração média das requisições em milissegundos.",
    "# TYPE petconecta_api_avg_duration_ms gauge",
    `petconecta_api_avg_duration_ms ${snapshot.avgDurationMs}`,
    "# HELP petconecta_api_memory_heap_used_bytes Memória heap usada pelo processo Node.js.",
    "# TYPE petconecta_api_memory_heap_used_bytes gauge",
    `petconecta_api_memory_heap_used_bytes ${snapshot.process.memory.heapUsedBytes}`,
  ];

  for (const [statusCode, count] of Object.entries(snapshot.statusCodes)) {
    lines.push(`petconecta_api_responses_total{status_code="${statusCode}"} ${count}`);
  }

  for (const route of snapshot.routes) {
    const label = route.route.replaceAll('"', "'");
    lines.push(`petconecta_api_route_requests_total{route="${label}"} ${route.requests}`);
    lines.push(`petconecta_api_route_avg_duration_ms{route="${label}"} ${route.avgDurationMs}`);
  }

  return `${lines.join("\n")}\n`;
}
