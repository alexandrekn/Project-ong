import { Router } from "express";
import { getMetricsSnapshot } from "../middleware/observability.js";
import { getAdoptionTrace, getBusinessMetrics, getEventLogs } from "../services/businessObservability.js";

const router = Router();

router.get("/metrics", (_req, res) => {
  res.json(getMetricsSnapshot());
});

router.get("/logs", (_req, res) => {
  res.json({ logs: getMetricsSnapshot().recentLogs });
});

router.get("/business", async (req, res, next) => {
  try {
    const metrics = await getBusinessMetrics({ days: req.query.days || 30 });
    res.json({ service: "petconecta-api", type: "business_metrics", metrics });
  } catch (error) {
    next(error);
  }
});

router.get("/events", async (req, res, next) => {
  try {
    const events = await getEventLogs({
      limit: req.query.limit || 80,
      eventCode: req.query.event_code,
      eventType: req.query.event_type,
      userId: req.query.user_id,
      entityType: req.query.entity_type,
    });
    res.json({ events });
  } catch (error) {
    next(error);
  }
});

router.get("/adoption-traces/:adoptionRequestId", async (req, res, next) => {
  try {
    const steps = await getAdoptionTrace(req.params.adoptionRequestId);
    res.json({ adoption_request_id: req.params.adoptionRequestId, steps });
  } catch (error) {
    next(error);
  }
});

export default router;
