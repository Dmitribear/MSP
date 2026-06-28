import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { serviceDistribution } from "../../data/charts";
import { tooltipStyle } from "./chartTheme";

export function ServiceDistributionChart() {
  return (
    <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 16 }}>
      <ResponsiveContainer width="55%" height={228}>
        <PieChart>
          <Pie
            data={serviceDistribution}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={88}
            paddingAngle={2}
            stroke="none"
          >
            {serviceDistribution.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>

      <div className="col gap-8 flex-1">
        {serviceDistribution.map((entry) => (
          <div className="row between center" key={entry.name}>
            <div className="row gap-8 center">
              <span className="dot-status" style={{ background: entry.color }} />
              <span style={{ fontSize: 12.5 }}>{entry.name}</span>
            </div>
            <span className="mono dim" style={{ fontSize: 12.5 }}>
              {entry.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
