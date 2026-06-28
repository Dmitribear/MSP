import type { ReactNode } from "react";

interface PanelProps {
  title?: string;
  sub?: string;
  action?: ReactNode;
  children: ReactNode;
  /** Set false when the body renders its own full-bleed content (e.g. a table). */
  pad?: boolean;
}

export function Panel({ title, sub, action, children, pad = true }: PanelProps) {
  return (
    <div className="card">
      {(title || action) && (
        <div className="card-head">
          <div>
            {title && <div className="h2">{title}</div>}
            {sub && (
              <div className="dim" style={{ fontSize: 12, marginTop: 2 }}>
                {sub}
              </div>
            )}
          </div>
          {action}
        </div>
      )}
      <div style={pad ? { padding: 18 } : undefined}>{children}</div>
    </div>
  );
}
