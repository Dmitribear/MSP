import { ArrowRight, ScanLine, Sparkles, FileSpreadsheet } from "lucide-react";
import { PageHeader } from "../components/molecules/PageHeader";
import { Panel } from "../components/molecules/Panel";
import { Badge } from "../components/atoms/Badge";
import { Tag } from "../components/atoms/Tag";
import { ConfidenceMeter } from "../components/atoms/ConfidenceMeter";
import { extractionSamples } from "../data/services";
import { formatKzt } from "../lib/format";

const FEATURES = [
  ["Поддержка форматов", "Excel, CSV, PDF (с OCR) — единый конвейер для любых структур таблиц."],
  ["Извлекаемые поля", "Клиника · услуга · категория · цена · валюта · единица измерения."],
  ["Авто-категоризация", "Услуги распределяются по 6 категориям на основе семантики названия."],
];

function RawServiceCard({
  clinic,
  raw,
  price,
}: {
  clinic: string;
  raw: string;
  price: string;
}) {
  return (
    <div className="card card-pad" style={{ background: "var(--surface-2)" }}>
      <div
        className="dim"
        style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: 0.5 }}
      >
        {clinic}
      </div>
      <div className="mono" style={{ marginTop: 10, fontSize: 13 }}>
        {raw}
      </div>
      <div
        className="mono"
        style={{ marginTop: 8, fontWeight: 700, color: "var(--green-bright)" }}
      >
        {price}
      </div>
    </div>
  );
}

export function ExtractionPage() {
  return (
    <div>
      <PageHeader
        title="Автоматическое извлечение данных"
        description="Система распознаёт структуру файла и извлекает клинику, услугу, категорию, цену и валюту — независимо от формата"
      />

      <Panel
        title="Распознавание схожих услуг"
        sub="Разные формулировки сопоставляются с одной эталонной услугой"
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr auto 1fr", alignItems: "stretch" }}
        >
          <RawServiceCard clinic="Клиника A" raw="Consultation" price="7 000 ₸" />
          <RawServiceCard clinic="Клиника B" raw="Doctor Consultation" price="7 500 ₸" />
          <div className="row center" style={{ justifyContent: "center" }}>
            <ArrowRight className="dim" size={22} />
          </div>
          <div
            className="card card-pad"
            style={{ background: "var(--green-soft)", borderColor: "var(--green-dim)" }}
          >
            <div className="row gap-8 center mb-16">
              <Sparkles size={15} style={{ color: "var(--green-bright)" }} />
              <Badge variant="green">Эталонная услуга</Badge>
            </div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Прием терапевта</div>
            <div className="dim" style={{ fontSize: 12, marginTop: 4 }}>
              Категория: Консультации
            </div>
            <div className="mt-16">
              <ConfidenceMeter value={0.96} />
            </div>
          </div>
        </div>
      </Panel>

      <div className="mt-16">
        <Panel
          title="Извлечённые строки"
          sub="Последний обработанный пакет файлов · 7 из 1 958 строк"
          action={
            <div className="row gap-8 center dim" style={{ fontSize: 12 }}>
              <ScanLine size={14} /> Точность распознавания: 94.2%
            </div>
          }
          pad={false}
        >
          <table className="table">
            <thead>
              <tr>
                <th>Исходная строка (из файла)</th>
                <th>Клиника</th>
                <th>→ Эталонная услуга</th>
                <th>Категория</th>
                <th className="num">Цена</th>
                <th>Валюта</th>
                <th>Уверенность</th>
              </tr>
            </thead>
            <tbody>
              {extractionSamples.map((row, index) => (
                <tr key={index}>
                  <td className="mono dim" style={{ fontSize: 12.5 }}>
                    {row.raw}
                  </td>
                  <td style={{ fontSize: 12.5 }}>{row.clinic}</td>
                  <td style={{ fontWeight: 600 }}>{row.standard}</td>
                  <td>
                    <Tag>{row.category}</Tag>
                  </td>
                  <td className="num">{formatKzt(row.price)}</td>
                  <td>
                    <Badge variant="neutral">KZT</Badge>
                  </td>
                  <td>
                    <ConfidenceMeter value={row.confidence} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <div className="grid mt-16" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        {FEATURES.map(([title, description]) => (
          <div className="card card-pad" key={title}>
            <FileSpreadsheet size={18} style={{ color: "var(--green-bright)" }} />
            <div style={{ fontWeight: 650, marginTop: 12 }}>{title}</div>
            <div className="dim" style={{ fontSize: 12.5, marginTop: 6 }}>
              {description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
