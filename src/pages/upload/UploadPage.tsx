import { PageHeader } from "../../components/molecules/PageHeader";
import { Panel } from "../../components/molecules/Panel";
import { useUploads } from "../../context/UploadProvider";
import { UploadDropzone } from "./UploadDropzone";
import { PipelineGuide } from "./PipelineGuide";
import { ProcessingJobCard } from "./ProcessingJobCard";
import { UploadHistoryTable } from "./UploadHistoryTable";

const DEMO_FILES = [
  "sunkar_pricelist.xlsx",
  "dostar_med_prices.csv",
  "emirmed_scan_prices.pdf",
];

export function UploadPage() {
  const { jobs, addFiles, dismiss } = useUploads();

  const startDemo = async () => {
    const files = await Promise.all(
      DEMO_FILES.map(async (name) => {
        const response = await fetch(`/samples/${name}`);
        const blob = await response.blob();
        return new File([blob], name);
      })
    );
    addFiles(files);
  };

  return (
    <div>
      <PageHeader
        title="Центр загрузки файлов"
        description="Поддержка Excel (.xlsx), CSV и PDF · автоматический парсинг, валидация и нормализация"
      />

      <div className="grid mb-16" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
        <UploadDropzone onFiles={addFiles} onDemo={startDemo} />
        <PipelineGuide />
      </div>

      {jobs.length > 0 && (
        <div className="mb-16">
          <Panel title="Обработка файлов" sub={`${jobs.length} в работе`}>
            <div className="col gap-16">
              {jobs.map((job) => (
                <ProcessingJobCard key={job.id} job={job} onDismiss={dismiss} />
              ))}
            </div>
          </Panel>
        </div>
      )}

      <UploadHistoryTable />
    </div>
  );
}
