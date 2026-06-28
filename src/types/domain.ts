export type FileFormat = "xlsx" | "csv" | "pdf";

export type ClinicStatus = "active" | "review" | "inactive";

export type UploadStatus =
  | "saved"
  | "normalization"
  | "validation"
  | "parsing"
  | "error";

export type PriceChangeStatus =
  | "increase"
  | "decrease"
  | "same"
  | "new"
  | "removed";

export type InsightSeverity = "high" | "medium" | "info" | "positive";

export type NotificationKind = "increase" | "new" | "error" | "complete";

export type ActivityKind =
  | "upload"
  | "increase"
  | "new"
  | "error"
  | "normalize"
  | "insight";

export interface Clinic {
  id: string;
  name: string;
  city: string;
  address: string;
  contact: string;
  phone: string;
  status: ClinicStatus;
  services: number;
  avgPrice: number;
  files: number;
  lastUpload: string;
  joined: string;
}

export interface PriceChange {
  id: string;
  clinic: string;
  service: string;
  category: string;
  oldPrice: number | null;
  newPrice: number | null;
  status: PriceChangeStatus;
  suspicious?: boolean;
}

export interface NormalizedService {
  standard: string;
  category: string;
  variants: string[];
  confidence: number;
  clinics: number;
  avgPrice: number;
}

export interface ExtractionSample {
  raw: string;
  clinic: string;
  standard: string;
  category: string;
  price: number;
  confidence: number;
}

export interface Upload {
  id: string;
  clinic: string;
  fileName: string;
  type: FileFormat;
  size: string;
  rows: number;
  status: UploadStatus;
  uploadedAt: string;
  newServices: number;
  changes: number;
}

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  text: string;
  meta: string;
  time: string;
}

export interface Insight {
  id: string;
  severity: InsightSeverity;
  title: string;
  body: string;
  clinic?: string;
  metric?: string;
}

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export interface ArchiveVersion {
  id: string;
  clinic: string;
  version: string;
  fileName: string;
  type: FileFormat;
  date: string;
  services: number;
  changes: number;
  author: string;
  current?: boolean;
}
