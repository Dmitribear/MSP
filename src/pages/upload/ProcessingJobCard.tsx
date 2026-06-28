import { CheckCircle2, Loader2, X, AlertCircle } from "lucide-react";
import { FileTypeBadge } from "../../components/atoms/FileTypeBadge";
import { Badge } from "../../components/atoms/Badge";
import { IconButton } from "../../components/atoms/IconButton";
import { ProgressBar } from "../../components/atoms/ProgressBar";
import { PipelineSteps } from "./PipelineSteps";
import { ExtractedRowsTable } from "./ExtractedRowsTable";
import { PIPELINE_STEPS, type ProcessingJob } from "./pipeline";

interface ProcessingJobCardProps {
  job: ProcessingJob;
  onDismiss: (id: number) => void;
}

export function ProcessingJobCard({ job, onDismiss }: ProcessingJobCardProps) {
  const { state, result } = job;

  return (
    <div className="card card-pad" style={{ background: "var(--surface-2)" }}>
      <div className="row between center mb-16">
        <div className="row gap-12 center">
          <StatusIcon state={state} />
          <div>
            <div className="row gap-8 center">
              <span style={{ fontWeight: 600, fontSize: 13 }}>{job.name}</span>
              <FileTypeBadge type={job.type} />
            </div>
            <div className="dim" style={{ fontSize: 11.5 }}>
              {job.size} · {subtitle(job)}
            </div>
          </div>
        </div>
        <IconButton size={34} onClick={() => onDismiss(job.id)}>
          <X size={15} />
        </IconButton>
      </div>

      {state === "error" ? (
        <div className="badge up" style={{ padding: "8px 12px" }}>
          <AlertCircle size={13} /> {job.error}
        </div>
      ) : (
        <PipelineSteps currentStep={job.step} complete={state === "done"} />
      )}

      {state === "processing" && <ProgressBar value={job.progress} />}

      {state === "done" && result && (
        <>
          <SummaryChips result={result} />
          <div
            className="card mt-16"
            style={{ background: "var(--surface)", overflow: "hidden" }}
          >
            <ExtractedRowsTable result={result} />
          </div>
        </>
      )}
    </div>
  );
}

function StatusIcon({ state }: { state: ProcessingJob["state"] }) {
  const map = {
    processing: { bg: "var(--surface-3)", color: "var(--text-muted)" },
    done: { bg: "var(--green-soft)", color: "var(--green-bright)" },
    error: { bg: "var(--up-soft)", color: "var(--up)" },
  }[state];

  return (
    <div className="kpi-icon" style={{ width: 34, height: 34, background: map.bg, color: map.color }}>
      {state === "processing" && <Loader2 size={18} className="spin" />}
      {state === "done" && <CheckCircle2 size={18} />}
      {state === "error" && <AlertCircle size={18} />}
    </div>
  );
}

function SummaryChips({ result }: { result: import("../../lib/api").UploadResultDto }) {
  const s = result.summary;
  return (
    <div className="row gap-8 wrap mt-16" style={{ marginBottom: 4 }}>
      <Badge variant="green">{result.clinic}</Badge>
      <Badge variant="neutral">Распознано {s.matched}/{s.total_rows}</Badge>
      {s.new_services > 0 && <Badge variant="info">Новых: {s.new_services}</Badge>}
      {s.increases > 0 && <Badge variant="up">Повышений: {s.increases}</Badge>}
      {s.decreases > 0 && <Badge variant="down">Снижений: {s.decreases}</Badge>}
      {s.suspicious > 0 && <Badge variant="warn">Подозрительных: {s.suspicious}</Badge>}
    </div>
  );
}

function subtitle(job: ProcessingJob): string {
  if (job.state === "done") return `обработка завершена · ${job.result?.clinic ?? ""}`;
  if (job.state === "error") return "ошибка обработки";
  return `${PIPELINE_STEPS[job.step]}…`;
}
