"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { formatDate, formatPrice } from "@/lib/utils";
import type { PriceHistory } from "@/types";

interface PriceHistoryChartProps {
  data: PriceHistory[];
  serviceName?: string;
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border bg-card shadow-lg p-3 text-sm">
      <p className="font-semibold">{formatPrice(payload[0].value)}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

export function PriceHistoryChart({ data, serviceName }: PriceHistoryChartProps) {
  if (!data.length) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        История цен недоступна
      </div>
    );
  }

  const chartData = data.map((d) => ({
    date: formatDate(d.validFrom),
    price: d.price,
  }));

  const prices = data.map((d) => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const latestPrice = prices[prices.length - 1];
  const prevPrice = prices[prices.length - 2];
  const delta = prevPrice ? ((latestPrice - prevPrice) / prevPrice) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Summary row */}
      <div className="flex items-center gap-6">
        <div>
          <div className="text-2xl font-bold">{formatPrice(latestPrice)}</div>
          <div className="text-xs text-muted-foreground mt-0.5">Текущая цена</div>
        </div>
        {delta !== 0 && (
          <div className={`text-sm font-semibold ${delta > 0 ? "text-red-500" : "text-green-600"}`}>
            {delta > 0 ? "+" : ""}{delta.toFixed(1)}% за период
          </div>
        )}
        <div className="ml-auto text-right">
          <div className="text-sm font-medium">
            {formatPrice(minPrice)} — {formatPrice(maxPrice)}
          </div>
          <div className="text-xs text-muted-foreground">Диапазон цен</div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16a34a" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              width={36}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="price"
              stroke="#16a34a"
              strokeWidth={2}
              fill="url(#priceGradient)"
              dot={{ fill: "#16a34a", strokeWidth: 0, r: 3 }}
              activeDot={{ r: 5, fill: "#16a34a" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
