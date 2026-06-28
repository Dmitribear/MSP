import { useRef, useState } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  FileText,
  File as FileIcon,
} from "lucide-react";

interface UploadDropzoneProps {
  onFiles: (files: FileList | File[]) => void;
  onDemo: () => void;
}

export function UploadDropzone({ onFiles, onDemo }: UploadDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={"dropzone" + (dragging ? " drag" : "")}
      onClick={() => inputRef.current?.click()}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (event.dataTransfer.files.length) onFiles(event.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".xlsx,.xls,.csv,.pdf"
        style={{ display: "none" }}
        onChange={(event) => event.target.files && onFiles(event.target.files)}
      />

      <div className="dz-icon">
        <UploadCloud size={26} />
      </div>
      <div style={{ fontSize: 15, fontWeight: 650 }}>
        Перетащите прайс-листы сюда
      </div>
      <div className="muted" style={{ marginTop: 6 }}>
        или нажмите, чтобы выбрать файлы · .xlsx, .csv, .pdf до 25 МБ
      </div>

      <div
        className="row center gap-12"
        style={{ justifyContent: "center", marginTop: 18 }}
      >
        <span className="badge green">
          <FileSpreadsheet size={12} /> Excel
        </span>
        <span className="badge info">
          <FileText size={12} /> CSV
        </span>
        <span className="badge up">
          <FileIcon size={12} /> PDF
        </span>
      </div>

      <button
        className="btn ghost sm"
        style={{ marginTop: 18 }}
        onClick={(event) => {
          event.stopPropagation();
          onDemo();
        }}
      >
        Запустить демо-обработку
      </button>
    </div>
  );
}
