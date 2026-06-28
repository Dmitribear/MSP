import { useState } from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  AlertTriangle,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "../components/molecules/PageHeader";
import { Panel } from "../components/molecules/Panel";
import { Tag } from "../components/atoms/Tag";
import { Badge } from "../components/atoms/Badge";
import { PriceChangeBadge } from "../components/atoms/PriceChangeBadge";
import { priceChanges } from "../data/price-changes";
import { changeAmount, changePercent } from "../lib/priceChange";
import { formatKzt, formatPercent } from "../lib/format";

type FilterKey =
  | "all"
  | "increase"
  | "decrease"
  | "new"
  | "removed"
  | "suspicious";

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "Все" },
  { key: "increase", label: "Повышение" },
  { key: "decrease", label: "Снижение" },
  { key: "new", label: "Новые" },
  { key: "removed", label: "Удалённые" },
  { key: "suspicious", label: "Подозрительные" },
];

function tone(value: number | null): string {
  if (value == null || value === 0) return "var(--text-dim)";
  return value > 0 ? "var(--up)" : "var(--down)";
}

export function PriceChangesPage() {
  const [filter, setFilter] = useState<FilterKey>("all");

  const rows = priceChanges.filter((change) => {
    if (filter === "all") return true;
    if (filter === "suspicious") return change.suspicious;
    return change.status === filter;
  });

  const count = (predicate: (c: (typeof priceChanges)[number]) => boolean) =>
    priceChanges.filter(predicate).length;

  return (
    <div>
      <PageHeader
        title="Детектор изменения цен"
        description="Сравнение нового прайс-листа с предыдущей версией · период: май → июнь 2026"
      />

      <div className="kpi-grid mb-16">
        <SummaryCard label="Повышений" value={count((c) => c.status === "increase")} color="var(--up)" icon={ArrowUpRight} />
        <SummaryCard label="Снижений" value={count((c) => c.status === "decrease")} color="var(--down)" icon={ArrowDownRight} />
        <SummaryCard label="Новых услуг" value={count((c) => c.status === "new")} color="var(--info)" icon={Plus} />
        <SummaryCard label="Подозрительных" value={count((c) => !!c.suspicious)} color="var(--warn)" icon={AlertTriangle} />
      </div>

      <div className="row between center mb-16 wrap gap-12">
        <div className="tabs">
          {FILTERS.map((option) => (
            <button
              key={option.key}
              className={"tab" + (filter === option.key ? " active" : "")}
              onClick={() => setFilter(option.key)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <span className="dim" style={{ fontSize: 12 }}>
          Показано {rows.length} из {priceChanges.length}
        </span>
      </div>

      <Panel pad={false}>
        <table className="table">
          <thead>
            <tr>
              <th>Услуга</th>
              <th>Клиника</th>
              <th>Категория</th>
              <th className="num">Старая цена</th>
              <th className="num">Новая цена</th>
              <th className="num">Разница</th>
              <th className="num">%</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((change) => {
              const amount = changeAmount(change);
              const percent = changePercent(change);
              return (
                <tr key={change.id}>
                  <td>
                    <div className="row gap-8 center">
                      <span style={{ fontWeight: 600 }}>{change.service}</span>
                      {change.suspicious && (
                        <Badge variant="warn">
                          <AlertTriangle size={11} />
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="muted" style={{ fontSize: 12.5 }}>
                    {change.clinic}
                  </td>
                  <td>
                    <Tag>{change.category}</Tag>
                  </td>
                  <td className="num dim">{formatKzt(change.oldPrice)}</td>
                  <td className="num" style={{ fontWeight: 600 }}>
                    {formatKzt(change.newPrice)}
                  </td>
                  <td className="num" style={{ color: tone(amount) }}>
                    {amount == null
                      ? "—"
                      : (amount > 0 ? "+" : "") + formatKzt(amount)}
                  </td>
                  <td className="num" style={{ color: tone(percent) }}>
                    {percent == null ? "—" : formatPercent(percent)}
                  </td>
                  <td>
                    <PriceChangeBadge status={change.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  color,
  icon: Icon,
}: {
  label: string;
  value: number;
  color: string;
  icon: LucideIcon;
}) {
  return (
    <div className="kpi">
      <div className="kpi-top">
        <div className="kpi-icon" style={{ background: "var(--surface-3)", color }}>
          <Icon size={18} />
        </div>
      </div>
      <div className="kpi-value" style={{ color }}>
        {value}
      </div>
      <div className="kpi-label mt-8">{label}</div>
    </div>
  );
}
