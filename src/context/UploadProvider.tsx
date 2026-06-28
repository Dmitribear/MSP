import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  advanceJob,
  detectFormat,
  formatFileSize,
  markDone,
  markFailed,
  type ProcessingJob,
} from "../pages/upload/pipeline";
import { uploadPriceList } from "../lib/api";

interface UploadContextValue {
  jobs: ProcessingJob[];
  addFiles: (files: FileList | File[]) => void;
  dismiss: (id: number) => void;
}

const TICK_MS = 500;
let nextJobId = 1;

const UploadContext = createContext<UploadContextValue | null>(null);

export function UploadProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<ProcessingJob[]>([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setJobs((prev) =>
        prev.some((job) => job.state === "processing")
          ? prev.map(advanceJob)
          : prev
      );
    }, TICK_MS);
    return () => clearInterval(timer);
  }, []);

  function update(id: number, transform: (job: ProcessingJob) => ProcessingJob) {
    setJobs((prev) => prev.map((job) => (job.id === id ? transform(job) : job)));
  }

  function addFiles(files: FileList | File[]) {
    for (const file of Array.from(files)) {
      const job: ProcessingJob = {
        id: nextJobId++,
        name: file.name,
        type: detectFormat(file.name),
        size: formatFileSize(file.size),
        step: 0,
        progress: 20,
        state: "processing",
      };
      setJobs((prev) => [job, ...prev]);

      uploadPriceList(file)
        .then((result) => update(job.id, (j) => markDone(j, result)))
        .catch((error: Error) => update(job.id, (j) => markFailed(j, error.message)));
    }
  }

  function dismiss(id: number) {
    setJobs((prev) => prev.filter((job) => job.id !== id));
  }

  return (
    <UploadContext.Provider value={{ jobs, addFiles, dismiss }}>
      {children}
    </UploadContext.Provider>
  );
}

export function useUploads(): UploadContextValue {
  const value = useContext(UploadContext);
  if (!value) throw new Error("useUploads must be used within UploadProvider");
  return value;
}
