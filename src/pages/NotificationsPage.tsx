import { useState } from "react";
import { BellOff, Settings2 } from "lucide-react";
import { PageHeader } from "../components/molecules/PageHeader";
import { Panel } from "../components/molecules/Panel";
import { NotificationRuleRow } from "../components/molecules/NotificationRuleRow";
import { notifications as initial, notificationRules } from "../data/notifications";
import { notificationVisuals } from "../lib/presentation";

export function NotificationsPage() {
  const [items, setItems] = useState(initial);
  const unread = items.filter((item) => !item.read).length;

  const markAllRead = () =>
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));

  const markRead = (id: string) =>
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );

  return (
    <div>
      <PageHeader
        title="Уведомления"
        description={
          unread > 0
            ? `${unread} непрочитанных оповещения`
            : "Все уведомления прочитаны"
        }
        actions={
          <button className="btn ghost" onClick={markAllRead}>
            <BellOff size={15} />
            Отметить все прочитанными
          </button>
        }
      />

      <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr" }}>
        <Panel title="Последние оповещения" pad={false}>
          <div style={{ padding: "4px 18px" }}>
            {items.map((item) => {
              const visual = notificationVisuals[item.kind];
              const Icon = visual.icon;
              return (
                <div
                  className="feed-item"
                  key={item.id}
                  onClick={() => markRead(item.id)}
                  style={{ cursor: "pointer" }}
                >
                  <div className="feed-icon" style={{ background: visual.background, color: visual.color }}>
                    <Icon size={15} />
                  </div>
                  <div className="flex-1">
                    <div className="row gap-8 center">
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{item.title}</span>
                      {!item.read && (
                        <span className="dot-status" style={{ background: "var(--green)" }} />
                      )}
                    </div>
                    <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                      {item.body}
                    </div>
                    <div className="feed-time">{item.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel
          title="Правила уведомлений"
          sub="Когда оповещать"
          action={<Settings2 size={16} className="dim" />}
        >
          <div className="col gap-12">
            {notificationRules.map((rule) => (
              <NotificationRuleRow
                key={rule.title}
                title={rule.title}
                description={rule.description}
                enabled={rule.enabled}
              />
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
