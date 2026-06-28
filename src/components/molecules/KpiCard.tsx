import type { ReactNode } from "react";
import { ArrowUpRight, ArrowDownRight, type LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  color?: string;
  soft?: string;
  delta?: string;
  deltaUp?: boolean;
  hint?: string;
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  color = "var(--text-muted)",
  soft = "var(--surface-3)",
  delta,
  deltaUp,
  hint,
}: KpiCardProps) {
  return (
    <div className="kpi">
      <div className="kpi-top">
        <div className="kpi-icon" style={{ background: soft, color }}>
          <Icon size={19} />
        </div>
        {delta && (
          <span className="badge neutral">
            {deltaUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {delta}
          </span>
        )}
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-foot">
        <span className="kpi-label">{label}</span>
        {hint && (
          <span className="dim" style={{ fontSize: 11 }}>
            · {hint}
          </span>
        )}
      </div>
    </div>
  );
}
