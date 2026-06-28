import { Panel } from "../../components/molecules/Panel";

const GUIDE = [
  ["Парсинг", "Извлечение таблиц из Excel, CSV и сканов PDF (OCR)."],
  ["Валидация", "Проверка цен, валют и обязательных полей."],
  ["Нормализация", "Сопоставление с эталонным каталогом услуг."],
  ["Сохранение", "Версионирование и сравнение с прошлым прайсом."],
];

export function PipelineGuide() {
  return (
    <Panel title="Как это работает" sub="Конвейер обработки">
      <div className="col gap-16">
        {GUIDE.map(([title, description], index) => (
          <div className="row gap-12" key={title}>
            <div
              className="kpi-icon"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-bright)",
                width: 30,
                height: 30,
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              {index + 1}
            </div>
            <div className="flex-1">
              <div style={{ fontWeight: 600, fontSize: 13 }}>{title}</div>
              <div className="dim" style={{ fontSize: 12 }}>
                {description}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
