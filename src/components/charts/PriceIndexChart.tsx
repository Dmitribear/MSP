import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { priceTrend } from "../../data/charts";
import { axisProps, gridStroke, tooltipStyle } from "./chartTheme";

export function PriceIndexChart() {
  return (
    <div style={{ padding: "16px 12px 8px" }}>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={priceTrend}>
          <defs>
            <linearGradient id="priceIndexFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#27c08a" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#27c08a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis dataKey="month" {...axisProps} />
          <YAxis domain={[98, 110]} {...axisProps} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "var(--border-strong)" }} />
          <Area
            type="monotone"
            dataKey="index"
            name="Индекс цен"
            stroke="#27c08a"
            strokeWidth={2.5}
            fill="url(#priceIndexFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
