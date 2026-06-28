import { AlertTriangle } from "lucide-react";
import { Tag } from "../../components/atoms/Tag";
import { Badge } from "../../components/atoms/Badge";
import { PriceChangeBadge } from "../../components/atoms/PriceChangeBadge";
import { ConfidenceMeter } from "../../components/atoms/ConfidenceMeter";
import { formatKzt } from "../../lib/format";
import type { UploadResultDto } from "../../lib/api";

export function ExtractedRowsTable({ result }: { result: UploadResultDto }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Исходная строка (из файла)</th>
          <th>→ Эталонная услуга</th>
          <th>Категория</th>
          <th className="num">Старая цена</th>
          <th className="num">Новая цена</th>
          <th>Статус</th>
          <th>Уверенность</th>
        </tr>
      </thead>
      <tbody>
        {result.rows.map((row, index) => (
          <tr key={index}>
            <td className="mono dim" style={{ fontSize: 12.5 }}>
              {row.raw}
            </td>
            <td>
              <div className="row gap-8 center">
                <span style={{ fontWeight: 600 }}>{row.standard}</span>
                {row.suspicious && (
                  <Badge variant="warn">
                    <AlertTriangle size={11} />
                  </Badge>
                )}
              </div>
            </td>
            <td>
              <Tag>{row.category}</Tag>
            </td>
            <td className="num dim">{formatKzt(row.old_price)}</td>
            <td className="num" style={{ fontWeight: 600 }}>
              {formatKzt(row.price)}
            </td>
            <td>
              <PriceChangeBadge status={row.status} />
            </td>
            <td>
              <ConfidenceMeter value={row.confidence} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
