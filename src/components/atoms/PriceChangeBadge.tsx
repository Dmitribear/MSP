import {
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Plus,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { PriceChangeStatus } from "../../types/domain";
import { Badge, type BadgeVariant } from "./Badge";

const STATUS: Record<
  PriceChangeStatus,
  { variant: BadgeVariant; label: string; icon: LucideIcon }
> = {
  increase: { variant: "up", label: "Повышение", icon: ArrowUpRight },
  decrease: { variant: "down", label: "Снижение", icon: ArrowDownRight },
  same: { variant: "neutral", label: "Без изменений", icon: Minus },
  new: { variant: "info", label: "Новая услуга", icon: Plus },
  removed: { variant: "warn", label: "Удалена", icon: Trash2 },
};

export function PriceChangeBadge({ status }: { status: PriceChangeStatus }) {
  const { variant, label, icon: Icon } = STATUS[status];
  return (
    <Badge variant={variant}>
      <Icon size={12} />
      {label}
    </Badge>
  );
}
