import type { LucideIcon } from "lucide-react";

interface FeedItemProps {
  icon: LucideIcon;
  color: string;
  background: string;
  title: string;
  meta: string;
}

export function FeedItem({
  icon: Icon,
  color,
  background,
  title,
  meta,
}: FeedItemProps) {
  return (
    <div className="feed-item">
      <div className="feed-icon" style={{ background, color }}>
        <Icon size={15} />
      </div>
      <div className="flex-1">
        <div style={{ fontSize: 13 }}>{title}</div>
        <div className="feed-time">{meta}</div>
      </div>
    </div>
  );
}
