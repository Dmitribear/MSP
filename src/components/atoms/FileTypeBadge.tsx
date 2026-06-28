import type { FileFormat } from "../../types/domain";
import { Badge, type BadgeVariant } from "./Badge";

const FORMAT: Record<FileFormat, { variant: BadgeVariant; label: string }> = {
  xlsx: { variant: "green", label: "XLSX" },
  csv: { variant: "info", label: "CSV" },
  pdf: { variant: "up", label: "PDF" },
};

export function FileTypeBadge({ type }: { type: FileFormat }) {
  const { variant, label } = FORMAT[type];
  return <Badge variant={variant}>{label}</Badge>;
}
