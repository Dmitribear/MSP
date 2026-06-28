import type { CSSProperties } from "react";

export const tooltipStyle: CSSProperties = {
  background: "var(--elevated)",
  border: "1px solid var(--border-strong)",
  borderRadius: 10,
  fontSize: 12,
  color: "var(--text)",
};

export const axisProps = {
  stroke: "var(--text-dim)",
  fontSize: 12,
  tickLine: false,
  axisLine: false,
} as const;

export const gridStroke = "var(--border)";
