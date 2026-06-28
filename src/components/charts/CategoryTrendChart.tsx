import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { priceTrend } from "../../data/charts";
import { axisProps, gridStroke, tooltipStyle } from "./chartTheme";

export function CategoryTrendChart() {
  return (
    <div style={{ padding: "16px 12px 8px" }}>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={priceTrend}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis dataKey="month" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="consults" name="Консультации" stroke="#27c08a" strokeWidth={2.5} dot={false} />
          <Line type="monotone" dataKey="diagnostics" name="Диагностика" stroke="#5b9bd5" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
