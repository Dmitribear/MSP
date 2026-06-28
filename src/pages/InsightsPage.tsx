import { Sparkles, Lightbulb } from "lucide-react";
import { PageHeader } from "../components/molecules/PageHeader";
import { Panel } from "../components/molecules/Panel";
import { InsightCard } from "../components/organisms/InsightCard";
import { insights, managerRecommendations } from "../data/insights";

export function InsightsPage() {
  const highPriority = insights.filter((i) => i.severity === "high").length;

  return (
    <div>
      <PageHeader
        title="AI-инсайты"
        description="Автоматические выводы и рекомендации для менеджеров по страхованию"
        actions={
          <button className="btn primary">
            <Sparkles size={16} />
            Сгенерировать заново
          </button>
        }
      />

      <div
        className="card card-pad mb-16"
        style={{
          background: "linear-gradient(120deg, var(--green-soft), transparent 70%)",
          borderColor: "var(--green-dim)",
        }}
      >
        <div className="row gap-12 center">
          <div
            className="insight-icon"
            style={{ background: "var(--green-soft-2)", color: "var(--green-bright)" }}
          >
            <Sparkles size={20} />
          </div>
          <div className="flex-1">
            <div style={{ fontWeight: 650 }}>
              За период обнаружено {insights.length} значимых сигналов, из них{" "}
              {highPriority} требуют немедленного внимания
            </div>
            <div className="dim" style={{ fontSize: 12.5, marginTop: 3 }}>
              Анализ основан на 113 прайс-листах от 10 клиник · модель: ценовые
              аномалии + сравнение с рынком
            </div>
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        {insights.map((insight) => (
          <InsightCard key={insight.id} insight={insight} />
        ))}
      </div>

      <div className="mt-16">
        <Panel title="Рекомендации для менеджеров" sub="Сгенерировано на основе инсайтов">
          <div className="col gap-12">
            {managerRecommendations.map((recommendation, index) => (
              <div className="row gap-12" key={index}>
                <Lightbulb
                  size={16}
                  style={{ color: "var(--green-bright)", flexShrink: 0, marginTop: 2 }}
                />
                <span style={{ fontSize: 13 }}>{recommendation}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
