import { useState } from "react";
import { History, RotateCcw, Download, Eye, Search, ShieldCheck } from "lucide-react";
import { PageHeader } from "../components/molecules/PageHeader";
import { Panel } from "../components/molecules/Panel";
import { StatCard } from "../components/molecules/StatCard";
import { FeedItem } from "../components/molecules/FeedItem";
import { FileTypeBadge } from "../components/atoms/FileTypeBadge";
import { Badge } from "../components/atoms/Badge";
import { IconButton } from "../components/atoms/IconButton";
import { archive, auditLog } from "../data/archive";

export function ArchivePage() {
  const [query, setQuery] = useState("");

  const versions = archive.filter((version) => {
    const text = `${version.clinic} ${version.fileName}`.toLowerCase();
    return text.includes(query.toLowerCase());
  });

  return (
    <div>
      <PageHeader
        title="Архив и история версий"
        description="Все загруженные версии прайс-листов · журнал изменений и аудит"
        actions={
          <div className="search" style={{ width: 280 }}>
            <Search size={15} />
            <input
              placeholder="Поиск по файлу или клинике…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        }
      />

      <div className="kpi-grid mb-16">
        <StatCard label="Всего версий" value="113" />
        <StatCard label="Хранится файлов" value="113" />
        <StatCard label="Восстановлений" value="7" />
        <StatCard label="Записей аудита" value="1 284" />
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1.5fr 1fr" }}>
        <Panel title="Версии прайс-листов" sub="История по клиникам" pad={false}>
          <table className="table">
            <thead>
              <tr>
                <th>Клиника</th>
                <th>Версия</th>
                <th>Файл</th>
                <th>Дата</th>
                <th className="num">Услуг</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {versions.map((version) => (
                <tr key={version.id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 12.5 }}>{version.clinic}</div>
                    <div className="dim" style={{ fontSize: 11 }}>{version.author}</div>
                  </td>
                  <td>
                    <Badge variant={version.current ? "green" : "neutral"}>
                      {version.version}
                      {version.current && " · текущая"}
                    </Badge>
                  </td>
                  <td>
                    <div className="row gap-8 center">
                      <FileTypeBadge type={version.type} />
                      <span className="mono dim" style={{ fontSize: 11.5 }}>
                        {version.fileName}
                      </span>
                    </div>
                  </td>
                  <td className="dim" style={{ fontSize: 12.5 }}>{version.date}</td>
                  <td className="num">{version.services}</td>
                  <td>
                    <div className="row gap-8" style={{ justifyContent: "flex-end" }}>
                      <IconButton size={30} title="Просмотр">
                        <Eye size={14} />
                      </IconButton>
                      <IconButton size={30} title="Скачать">
                        <Download size={14} />
                      </IconButton>
                      <IconButton
                        size={30}
                        title="Восстановить"
                        disabled={version.current}
                        style={{ opacity: version.current ? 0.4 : 1 }}
                      >
                        <RotateCcw size={14} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel
          title="Журнал аудита"
          sub="Кто и что изменил"
          action={<ShieldCheck size={16} style={{ color: "var(--green-bright)" }} />}
        >
          {auditLog.map((entry, index) => (
            <FeedItem
              key={index}
              icon={History}
              color="var(--text-muted)"
              background="var(--surface-3)"
              title={entry.action}
              meta={`${entry.target} · ${entry.user} · ${entry.time}`}
            />
          ))}
        </Panel>
      </div>
    </div>
  );
}
