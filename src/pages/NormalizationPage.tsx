import { useMemo, useState } from "react";
import { GitMerge, ArrowRight, Search } from "lucide-react";
import { PageHeader } from "../components/molecules/PageHeader";
import { StatCard } from "../components/molecules/StatCard";
import { Badge } from "../components/atoms/Badge";
import { Tag } from "../components/atoms/Tag";
import { ConfidenceMeter } from "../components/atoms/ConfidenceMeter";
import { normalizedServices } from "../data/services";
import { formatKzt } from "../lib/format";
import type { NormalizedService } from "../types/domain";

function matches(service: NormalizedService, query: string): boolean {
  const q = query.toLowerCase();
  return (
    service.standard.toLowerCase().includes(q) ||
    service.variants.some((variant) => variant.toLowerCase().includes(q))
  );
}

export function NormalizationPage() {
  const [query, setQuery] = useState("");

  const results = useMemo(
    () => normalizedServices.filter((service) => matches(service, query)),
    [query]
  );

  const avgConfidence = Math.round(
    (normalizedServices.reduce((sum, s) => sum + s.confidence, 0) /
      normalizedServices.length) *
      100
  );

  return (
    <div>
      <PageHeader
        title="Нормализация услуг"
        description="Единый эталонный каталог: разные названия одной услуги объединяются в стандарт с оценкой уверенности"
        actions={
          <div className="search" style={{ width: 280 }}>
            <Search size={15} />
            <input
              placeholder="Поиск услуги или варианта…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        }
      />

      <div className="kpi-grid mb-16">
        <StatCard label="Эталонных услуг" value="312" />
        <StatCard label="Вариантов сопоставлено" value="1 958" />
        <StatCard label="Средняя уверенность" value={`${avgConfidence}%`} tone="accent" />
        <StatCard label="Требуют ручной проверки" value="24" tone="warn" />
      </div>

      <div className="col gap-16">
        {results.map((service) => (
          <div className="card card-pad" key={service.standard}>
            <div
              className="grid"
              style={{ gridTemplateColumns: "1.4fr auto 1fr", alignItems: "center", gap: 24 }}
            >
              <div>
                <div
                  className="dim"
                  style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}
                >
                  Найденные варианты ({service.variants.length})
                </div>
                <div className="col gap-8">
                  {service.variants.map((variant) => (
                    <div className="row gap-8 center" key={variant}>
                      <span className="dot-status" style={{ background: "var(--text-dim)" }} />
                      <span className="mono" style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                        {variant}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <ArrowRight className="dim" size={22} />

              <div
                className="card card-pad"
                style={{ background: "var(--green-soft)", borderColor: "var(--green-dim)" }}
              >
                <div className="row between center mb-16">
                  <Badge variant="green">
                    <GitMerge size={12} /> Стандарт
                  </Badge>
                  <Tag>{service.category}</Tag>
                </div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{service.standard}</div>
                <div className="row between center mt-16">
                  <span className="dim" style={{ fontSize: 12 }}>
                    {service.clinics} клиник · ср. {formatKzt(service.avgPrice)}
                  </span>
                  <ConfidenceMeter value={service.confidence} />
                </div>
              </div>
            </div>
          </div>
        ))}

        {results.length === 0 && (
          <div className="card empty">Ничего не найдено по запросу «{query}»</div>
        )}
      </div>
    </div>
  );
}
