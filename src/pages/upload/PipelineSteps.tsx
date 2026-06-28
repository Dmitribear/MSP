import { CheckCircle2 } from "lucide-react";
import { PIPELINE_STEPS } from "./pipeline";

interface PipelineStepsProps {
  currentStep: number;
  complete: boolean;
}

export function PipelineSteps({ currentStep, complete }: PipelineStepsProps) {
  return (
    <div className="steps mb-16" style={{ flexWrap: "wrap", rowGap: 8 }}>
      {PIPELINE_STEPS.map((label, index) => {
        const done = index < currentStep || complete;
        const active = index === currentStep && !complete;
        const stateClass = done ? "done" : active ? "active" : "";
        return (
          <div key={label} style={{ display: "flex", alignItems: "center" }}>
            <div className={`step ${stateClass}`}>
              <div className="step-dot">
                {done ? <CheckCircle2 size={12} /> : index + 1}
              </div>
              {label}
            </div>
            {index < PIPELINE_STEPS.length - 1 && (
              <div className={`step-line ${done ? "done" : ""}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
