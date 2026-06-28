interface ConfidenceMeterProps {
  /** Confidence as a 0–1 ratio. */
  value: number;
}

function colorFor(value: number): string {
  if (value >= 0.95) return "var(--green)";
  if (value >= 0.85) return "var(--warn)";
  return "var(--up)";
}

export function ConfidenceMeter({ value }: ConfidenceMeterProps) {
  const pct = Math.round(value * 100);
  const color = colorFor(value);
  return (
    <div className="conf">
      <div className="conf-bar">
        <span style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="mono" style={{ fontSize: 12, color }}>
        {pct}%
      </span>
    </div>
  );
}
