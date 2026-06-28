import type { ReactNode } from "react";

export type BadgeVariant =
  | "green"
  | "up"
  | "down"
  | "warn"
  | "info"
  | "purple"
  | "neutral";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

export function Badge({ variant = "neutral", children }: BadgeProps) {
  return <span className={`badge ${variant}`}>{children}</span>;
}
