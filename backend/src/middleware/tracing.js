import { context, SpanStatusCode, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("petconecta-http");

export function tracingMiddleware(req, res, next) {
  const routeName = `${req.method} ${req.originalUrl || req.url}`;

  const span = tracer.startSpan(routeName, {
    attributes: {
      "http.method": req.method,
      "http.url": req.originalUrl || req.url,
      "http.route": req.route?.path || req.path,
      "http.target": req.originalUrl || req.url,
      "http.user_agent": req.get("user-agent") || "",
      "net.peer.ip": req.ip || "",
      "service.name": process.env.OTEL_SERVICE_NAME || "petconecta-api",
    },
  });

  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1_000_000;

    span.setAttribute("http.status_code", res.statusCode);
    span.setAttribute("http.response_content_length", res.get("content-length") || 0);
    span.setAttribute("http.duration_ms", Number(durationMs.toFixed(2)));

    if (res.statusCode >= 500) {
      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: `HTTP ${res.statusCode}`,
      });
    } else {
      span.setStatus({
        code: SpanStatusCode.OK,
      });
    }

    span.end();
  });

  res.on("error", (error) => {
    span.recordException(error);
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: error.message,
    });
    span.end();
  });

  context.with(trace.setSpan(context.active(), span), () => next());
}