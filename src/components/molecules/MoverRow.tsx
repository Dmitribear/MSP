import { ProgressBar } from "../atoms/ProgressBar";

interface MoverRowProps {
  service: string;
  pct: number;
  clinic: string;
  /** Largest absolute pct in the list, used to scale the bar. */
  max: number;
  color: string;
}

export function MoverRow({ service, pct, clinic, max, color }: MoverRowProps) {
  const width = (Math.abs(pct) / max) * 100;
  return (
    <div>
      <div className="row between center" style={{ marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 500 }}>{service}</span>
        <span className="mono" style={{ fontSize: 13, fontWeight: 700, color }}>
          {pct > 0 ? "+" : ""}
          {pct}%
        </span>
      </div>
      <div className="row gap-8 center">
        <div className="flex-1">
          <ProgressBar value={width} color={color} height={7} />
        </div>
        <span
          className="dim"
          style={{ fontSize: 11.5, width: 64, textAlign: "right" }}
        >
          {clinic}
        </span>
      </div>
    </div>
  );
}
