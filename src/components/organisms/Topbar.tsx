import { useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, Bell, Plus } from "lucide-react";
import { findNavItem } from "../../config/navigation";
import { IconButton } from "../atoms/IconButton";
import { useUploads } from "../../context/UploadProvider";

export function Topbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { addFiles } = useUploads();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const current = findNavItem(pathname);

  function handleSelected(files: FileList | null) {
    if (!files || files.length === 0) return;
    addFiles(files);
    navigate("/upload");
  }

  return (
    <header className="topbar">
      <div className="flex-1">
        <div className="page-title">{current.label}</div>
        <div className="page-sub">{current.sub}</div>
      </div>

      <div className="search">
        <Search size={15} />
        <input placeholder="Поиск клиник, услуг, файлов…" />
      </div>

      <IconButton showDot onClick={() => navigate("/notifications")}>
        <Bell size={17} />
      </IconButton>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".xlsx,.xls,.csv,.pdf"
        style={{ display: "none" }}
        onChange={(event) => handleSelected(event.target.files)}
      />
      <button className="btn primary" onClick={() => fileInputRef.current?.click()}>
        <Plus size={16} />
        Загрузить прайс
      </button>
    </header>
  );
}
