import { Panel } from "../../components/molecules/Panel";
import { FileTypeBadge } from "../../components/atoms/FileTypeBadge";
import { UploadStatusBadge } from "../../components/atoms/UploadStatusBadge";
import { uploads } from "../../data/uploads";

export function RecentUploadsTable() {
  return (
    <Panel title="Недавние загрузки" sub="Статус обработки файлов" pad={false}>
      <table className="table">
        <thead>
          <tr>
            <th>Клиника / файл</th>
            <th>Тип</th>
            <th className="num">Строк</th>
            <th>Статус</th>
            <th className="num">Изменений</th>
          </tr>
        </thead>
        <tbody>
          {uploads.slice(0, 6).map((upload) => (
            <tr key={upload.id}>
              <td>
                <div style={{ fontWeight: 600 }}>{upload.clinic}</div>
                <div className="dim mono" style={{ fontSize: 11.5 }}>
                  {upload.fileName}
                </div>
              </td>
              <td>
                <FileTypeBadge type={upload.type} />
              </td>
              <td className="num">{upload.rows}</td>
              <td>
                <UploadStatusBadge status={upload.status} />
              </td>
              <td className="num">{upload.changes || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
