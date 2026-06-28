import type { FileFormat } from "../../types/domain";
import type { UploadResultDto } from "../../lib/api";

export const PIPELINE_STEPS = [
  "Загружен",
  "Парсинг",
  "Валидация",
  "Нормализация",
  "Сохранён",
] as const;

const LAST_STEP = PIPELINE_STEPS.length - 1;
// While waiting for the server response, the animation holds here (before "Сохранён").
const WAIT_STEP = LAST_STEP - 1;

export type JobState = "processing" | "done" | "error";

export interface ProcessingJob {
  id: number;
  name: string;
  type: FileFormat;
  size: string;
  /** Index into PIPELINE_STEPS. */
  step: number;
  /** Progress within the current step, 0–100. */
  progress: number;
  state: JobState;
  result?: UploadResultDto;
  error?: string;
}

export function detectFormat(fileName: string): FileFormat {
  const name = fileName.toLowerCase();
  if (name.endsWith(".csv")) return "csv";
  if (name.endsWith(".pdf")) return "pdf";
  return "xlsx";
}

export function formatFileSize(bytes: number): string {
  if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} МБ`;
  return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
}

export function isJobComplete(job: ProcessingJob): boolean {
  return job.state !== "processing";
}

/** Advances the on-screen animation one tick, capped until the server replies. */
export function advanceJob(job: ProcessingJob): ProcessingJob {
  if (job.state !== "processing") return job;

  const progress = job.progress + Math.random() * 18 + 8;
  if (progress < 100) return { ...job, progress };

  if (job.step >= WAIT_STEP) return { ...job, step: WAIT_STEP, progress: 100 };
  return { ...job, step: job.step + 1, progress: 0 };
}

export function markDone(job: ProcessingJob, result: UploadResultDto): ProcessingJob {
  return { ...job, state: "done", step: LAST_STEP, progress: 100, result };
}

export function markFailed(job: ProcessingJob, error: string): ProcessingJob {
  return { ...job, state: "error", error };
}
