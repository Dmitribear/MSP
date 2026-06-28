import type { UploadStatus } from "../../types/domain";
import { Badge, type BadgeVariant } from "./Badge";

const STATUS: Record<UploadStatus, { variant: BadgeVariant; label: string }> = {
  saved: { variant: "green", label: "Сохранён" },
  normalization: { variant: "purple", label: "Нормализация" },
  validation: { variant: "info", label: "Валидация" },
  parsing: { variant: "warn", label: "Парсинг" },
  error: { variant: "up", label: "Ошибка" },
};

export function UploadStatusBadge({ status }: { status: UploadStatus }) {
  const { variant, label } = STATUS[status];
  return <Badge variant={variant}>{label}</Badge>;
}
