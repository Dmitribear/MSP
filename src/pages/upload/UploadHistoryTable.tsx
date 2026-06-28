import { Panel } from "../../components/molecules/Panel";
import { FileTypeBadge } from "../../components/atoms/FileTypeBadge";
import { UploadStatusBadge } from "../../components/atoms/UploadStatusBadge";
import { uploads } from "../../data/uploads";

export function UploadHistoryTable() {
  return (
    <Panel title="История загрузок" sub="Последние обработанные файлы" pad={false}>
      <table className="table">
        <thead>
          <tr>
            <th>Файл</th>
            <th>Клиника</th>
            <th>Тип</th>
            <th className="num">Строк</th>
            <th className="num">Новых</th>
            <th>Статус</th>
            <th>Время</th>
          </tr>
        </thead>
        <tbody>
          {uploads.map((upload) => (
            <tr key={upload.id}>
              <td className="mono" style={{ fontSize: 12.5 }}>
                {upload.fileName}
              </td>
              <td>{upload.clinic}</td>
              <td>
                <FileTypeBadge type={upload.type} />
              </td>
              <td className="num">{upload.rows}</td>
              <td className="num">{upload.newServices || "—"}</td>
              <td>
                <UploadStatusBadge status={upload.status} />
              </td>
              <td className="dim">{upload.uploadedAt}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
