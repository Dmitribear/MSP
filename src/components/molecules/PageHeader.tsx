import type { ReactNode } from "react";

interface PageHeaderProps {
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="page-head">
      <div>
        <h1 className="h1">{title}</h1>
        {description && (
          <p className="muted" style={{ margin: "6px 0 0" }}>
            {description}
          </p>
        )}
      </div>
      {actions}
    </div>
  );
}
