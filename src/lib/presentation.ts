import {
  UploadCloud,
  TrendingUp,
  Sparkles,
  GitMerge,
  CircleAlert,
  CheckCircle2,
  AlertTriangle,
  TrendingDown,
  Info,
  type LucideIcon,
} from "lucide-react";
import type {
  ActivityKind,
  InsightSeverity,
  NotificationKind,
} from "../types/domain";

export interface Visual {
  color: string;
  background: string;
  icon: LucideIcon;
}

export const activityVisuals: Record<ActivityKind, Visual> = {
  upload: { color: "var(--green-bright)", background: "var(--green-soft)", icon: UploadCloud },
  increase: { color: "var(--up)", background: "var(--up-soft)", icon: TrendingUp },
  new: { color: "var(--info)", background: "var(--info-soft)", icon: Sparkles },
  normalize: { color: "var(--purple)", background: "var(--purple-soft)", icon: GitMerge },
  insight: { color: "var(--green-bright)", background: "var(--green-soft)", icon: Sparkles },
  error: { color: "var(--up)", background: "var(--up-soft)", icon: CircleAlert },
};

export const notificationVisuals: Record<NotificationKind, Visual> = {
  increase: { color: "var(--up)", background: "var(--up-soft)", icon: TrendingUp },
  new: { color: "var(--info)", background: "var(--info-soft)", icon: Sparkles },
  error: { color: "var(--up)", background: "var(--up-soft)", icon: CircleAlert },
  complete: { color: "var(--green-bright)", background: "var(--green-soft)", icon: CheckCircle2 },
};

export interface SeverityVisual extends Visual {
  label: string;
}

export const insightVisuals: Record<InsightSeverity, SeverityVisual> = {
  high: { color: "var(--up)", background: "var(--up-soft)", icon: AlertTriangle, label: "Высокий приоритет" },
  medium: { color: "var(--warn)", background: "var(--warn-soft)", icon: TrendingUp, label: "Средний приоритет" },
  positive: { color: "var(--down)", background: "var(--down-soft)", icon: TrendingDown, label: "Возможность" },
  info: { color: "var(--info)", background: "var(--info-soft)", icon: Info, label: "Информация" },
};
