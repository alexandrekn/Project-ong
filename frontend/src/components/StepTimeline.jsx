import { Check } from "lucide-react";

export default function StepTimeline({ steps }) {
  return (
    <div className="timeline">
      {steps.map((step) => (
        <div key={step.id} className={step.done ? "timeline-item done" : step.active ? "timeline-item active" : "timeline-item"}>
          <span className="timeline-dot">{step.done ? <Check size={16} /> : step.id}</span>
          <span>
            <strong>{step.title}</strong>
            <small>{step.subtitle}{step.done ? " ✓" : ""}</small>
          </span>
        </div>
      ))}
    </div>
  );
}
