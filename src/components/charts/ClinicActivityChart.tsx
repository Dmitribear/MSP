import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { clinicActivity } from "../../data/charts";
import { axisProps, gridStroke, tooltipStyle } from "./chartTheme";

export function ClinicActivityChart() {
  return (
    <div style={{ padding: "16px 12px 8px" }}>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={clinicActivity} layout="vertical" margin={{ left: 20 }}>
          <defs>
            <linearGradient id="clinicActivityFill" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1c8d66" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
          <XAxis type="number" {...axisProps} />
          <YAxis type="category" dataKey="clinic" width={80} {...axisProps} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--surface-2)" }} />
          <Bar dataKey="uploads" name="Загрузки" fill="url(#clinicActivityFill)" radius={[0, 5, 5, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
