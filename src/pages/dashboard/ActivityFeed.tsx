import { Panel } from "../../components/molecules/Panel";
import { FeedItem } from "../../components/molecules/FeedItem";
import { activity } from "../../data/activity";
import { activityVisuals } from "../../lib/presentation";

export function ActivityFeed() {
  return (
    <Panel title="Лента активности" sub="Последние события системы">
      {activity.map((item) => {
        const visual = activityVisuals[item.kind];
        return (
          <FeedItem
            key={item.id}
            icon={visual.icon}
            color={visual.color}
            background={visual.background}
            title={item.text}
            meta={`${item.meta} · ${item.time}`}
          />
        );
      })}
    </Panel>
  );
}
