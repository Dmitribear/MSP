import { useState } from "react";
import { Toggle } from "../atoms/Toggle";

interface NotificationRuleRowProps {
  title: string;
  description: string;
  enabled: boolean;
}

export function NotificationRuleRow({
  title,
  description,
  enabled,
}: NotificationRuleRowProps) {
  const [on, setOn] = useState(enabled);
  return (
    <div
      className="row between center"
      style={{ paddingBottom: 12, borderBottom: "1px solid var(--border)" }}
    >
      <div>
        <div style={{ fontWeight: 600, fontSize: 13 }}>{title}</div>
        <div className="dim" style={{ fontSize: 12 }}>
          {description}
        </div>
      </div>
      <Toggle on={on} onChange={setOn} />
    </div>
  );
}
