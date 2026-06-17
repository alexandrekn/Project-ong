import "dotenv/config";

import { diag, DiagConsoleLogger, DiagLogLevel } from "@opentelemetry/api";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { ConsoleSpanExporter } from "@opentelemetry/sdk-trace-base";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";

const enabled = String(process.env.OTEL_ENABLED || "true").toLowerCase() === "true";
const exporterType = String(process.env.OTEL_EXPORTER || "console").toLowerCase();

const serviceName = process.env.OTEL_SERVICE_NAME || "petconecta-api";
const environment = process.env.NODE_ENV || process.env.DD_ENV || "development";

process.env.OTEL_SERVICE_NAME = serviceName;

const currentResourceAttributes = process.env.OTEL_RESOURCE_ATTRIBUTES || "";

const defaultResourceAttributes = [
  `service.name=${serviceName}`,
  "service.namespace=petconecta",
  `deployment.environment=${environment}`,
];

process.env.OTEL_RESOURCE_ATTRIBUTES = currentResourceAttributes
  ? `${currentResourceAttributes},${defaultResourceAttributes.join(",")}`
  : defaultResourceAttributes.join(",");

function buildOtlpTraceUrl() {
  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT || "http://localhost:4318";

  if (endpoint.endsWith("/v1/traces")) {
    return endpoint;
  }

  return `${endpoint.replace(/\/$/, "")}/v1/traces`;
}

if (!enabled) {
  console.log("[otel] OpenTelemetry desativado por OTEL_ENABLED=false");
} else {
  diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.ERROR);

  const traceExporter =
    exporterType === "otlp"
      ? new OTLPTraceExporter({
          url: buildOtlpTraceUrl(),
        })
      : new ConsoleSpanExporter();

  const sdk = new NodeSDK({
    traceExporter,
    instrumentations: [
      getNodeAutoInstrumentations({
        "@opentelemetry/instrumentation-fs": {
          enabled: false,
        },
      }),
    ],
  });

  try {
    await sdk.start();

    console.log(
      `[otel] OpenTelemetry iniciado | service=${serviceName} | exporter=${exporterType}`
    );

    if (exporterType === "otlp") {
      console.log(`[otel] Exportando traces para ${buildOtlpTraceUrl()}`);
    }
  } catch (error) {
    console.error("[otel] Falha ao iniciar OpenTelemetry:", error);
  }

  process.on("SIGTERM", () => {
    sdk
      .shutdown()
      .then(() => console.log("[otel] OpenTelemetry finalizado"))
      .catch((error) => console.error("[otel] Erro ao finalizar OpenTelemetry:", error))
      .finally(() => process.exit(0));
  });
}