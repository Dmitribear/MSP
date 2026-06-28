interface ProgressBarProps {
  /** Fill amount, 0–100. */
  value: number;
  color?: string;
  height?: number;
}

export function ProgressBar({ value, color, height }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="progress" style={height ? { height } : undefined}>
      <span style={{ width: `${clamped}%`, background: color }} />
    </div>
  );
}
