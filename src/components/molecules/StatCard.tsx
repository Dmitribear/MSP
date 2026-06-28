interface StatCardProps {
  label: string;
  value: string;
  tone?: "default" | "accent" | "warn";
}

const TONE: Record<NonNullable<StatCardProps["tone"]>, string | undefined> = {
  default: undefined,
  accent: "var(--green-bright)",
  warn: "var(--warn)",
};

/** Compact metric without an icon — used in secondary KPI rows. */
export function StatCard({ label, value, tone = "default" }: StatCardProps) {
  return (
    <div className="kpi">
      <div className="kpi-value" style={{ color: TONE[tone] }}>
        {value}
      </div>
      <div className="kpi-label mt-8">{label}</div>
    </div>
  );
}
