import { Tag } from "../atoms/Tag";
import { insightVisuals } from "../../lib/presentation";
import type { Insight } from "../../types/domain";

export function InsightCard({ insight }: { insight: Insight }) {
  const visual = insightVisuals[insight.severity];
  const Icon = visual.icon;

  return (
    <div className="insight">
      <div className="insight-icon" style={{ background: visual.background, color: visual.color }}>
        <Icon size={19} />
      </div>
      <div className="flex-1">
        <div className="row between center" style={{ marginBottom: 6 }}>
          <span className="badge" style={{ background: visual.background, color: visual.color }}>
            {visual.label}
          </span>
          {insight.metric && (
            <span className="mono" style={{ fontWeight: 700, color: visual.color }}>
              {insight.metric}
            </span>
          )}
        </div>
        <div style={{ fontWeight: 650, fontSize: 14 }}>{insight.title}</div>
        <div className="muted" style={{ fontSize: 13, marginTop: 6, lineHeight: 1.55 }}>
          {insight.body}
        </div>
        {insight.clinic && (
          <div className="row gap-8 center mt-16">
            <Tag>{insight.clinic}</Tag>
            <button className="btn ghost sm" style={{ marginLeft: "auto" }}>
              Открыть клинику
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
