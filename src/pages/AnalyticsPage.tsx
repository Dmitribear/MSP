import { PageHeader } from "../components/molecules/PageHeader";
import { Panel } from "../components/molecules/Panel";
import { MoverRow } from "../components/molecules/MoverRow";
import { CategoryTrendChart } from "../components/charts/CategoryTrendChart";
import { ServiceDistributionChart } from "../components/charts/ServiceDistributionChart";
import { ClinicActivityChart } from "../components/charts/ClinicActivityChart";
import { clinics } from "../data/clinics";
import { CITIES, CATEGORIES } from "../data/catalog";
import { topIncreasing, topDecreasing } from "../data/charts";

function FilterBar() {
  return (
    <div className="card card-pad mb-16">
      <div className="row gap-12 wrap center">
        <span className="dim" style={{ fontSize: 12, fontWeight: 600 }}>
          Фильтры:
        </span>
        <select className="select">
          <option>Все клиники</option>
          {clinics.map((clinic) => (
            <option key={clinic.id}>{clinic.name}</option>
          ))}
        </select>
        <select className="select">
          <option>Все города</option>
          {CITIES.map((city) => (
            <option key={city}>{city}</option>
          ))}
        </select>
        <select className="select">
          <option>Все категории</option>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
        <select className="select">
          <option>Янв – Июн 2026</option>
          <option>Последние 30 дней</option>
          <option>Последний квартал</option>
          <option>2025 год</option>
        </select>
        <button className="btn ghost sm" style={{ marginLeft: "auto" }}>
          Сбросить
        </button>
      </div>
    </div>
  );
}

export function AnalyticsPage() {
  return (
    <div>
      <PageHeader
        title="Аналитика"
        description="Тренды цен, активность клиник и распределение услуг по сети"
      />

      <FilterBar />

      <div className="grid mb-16" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Panel title="Тренд цен по категориям" sub="Средняя цена, ₸" pad={false}>
          <CategoryTrendChart />
        </Panel>
        <Panel title="Распределение услуг" sub="Доля категорий в каталоге" pad={false}>
          <ServiceDistributionChart />
        </Panel>
      </div>

      <div className="grid mb-16" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Panel title="Топ повышений цен" sub="Услуги с наибольшим ростом, %">
          <div className="col gap-12">
            {topIncreasing.map((item) => (
              <MoverRow key={item.service} {...item} max={28} color="var(--up)" />
            ))}
          </div>
        </Panel>
        <Panel title="Топ снижений цен" sub="Услуги с наибольшим падением, %">
          <div className="col gap-12">
            {topDecreasing.map((item) => (
              <MoverRow key={item.service} {...item} max={9} color="var(--down)" />
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Активность клиник" sub="Загруженных прайс-листов за период" pad={false}>
        <ClinicActivityChart />
      </Panel>
    </div>
  );
}
