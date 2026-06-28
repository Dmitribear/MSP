import type { FileFormat, PriceChangeStatus } from "../types/domain";

const API_BASE = import.meta.env.VITE_API_BASE ?? "";

export interface ExtractedRowDto {
  raw: string;
  standard: string;
  category: string;
  price: number | null;
  currency: string;
  confidence: number;
  status: PriceChangeStatus;
  old_price: number | null;
  suspicious: boolean;
}

export interface UploadSummaryDto {
  total_rows: number;
  matched: number;
  new_services: number;
  increases: number;
  decreases: number;
  removed: number;
  suspicious: number;
}

export interface UploadResultDto {
  file_name: string;
  file_type: FileFormat;
  clinic: string;
  summary: UploadSummaryDto;
  rows: ExtractedRowDto[];
}

export async function uploadPriceList(file: File): Promise<UploadResultDto> {
  const form = new FormData();
  form.append("file", file);

  const response = await fetch(`${API_BASE}/api/uploads`, {
    method: "POST",
    body: form,
  });

  if (!response.ok) {
    const detail = await response
      .json()
      .then((body) => body.detail as string)
      .catch(() => "Ошибка обработки файла");
    throw new Error(detail);
  }
  return response.json();
}
