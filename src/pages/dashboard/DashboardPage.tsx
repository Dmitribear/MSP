import {
  Building2,
  FileStack,
  Stethoscope,
  Sparkles,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  UploadCloud,
  ArrowUpRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../components/molecules/PageHeader";
import { Panel } from "../../components/molecules/Panel";
import { KpiCard } from "../../components/molecules/KpiCard";
import { PriceIndexChart } from "../../components/charts/PriceIndexChart";
import { UploadVolumeChart } from "../../components/charts/UploadVolumeChart";
import { dashboardStats as stats } from "../../data/dashboard";
import { ActivityFeed } from "./ActivityFeed";
import { RecentUploadsTable } from "./RecentUploadsTable";

export function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title="Добро пожаловать, Алия 👋"
        description="Сводка по обработке прайс-листов партнёрских клиник · обновлено сегодня, 09:14"
        actions={
          <div className="row gap-8">
            <button className="btn ghost">Экспорт отчёта</button>
            <button className="btn primary" onClick={() => navigate("/upload")}>
              <UploadCloud size={16} />
              Загрузить прайс
            </button>
          </div>
        }
      />

      <div className="kpi-grid mb-16">
        <KpiCard label="Партнёрских клиник" value={stats.clinics} icon={Building2} hint={`${stats.activeClinics} активны`} />
        <KpiCard label="Загружено прайс-листов" value={stats.priceLists} icon={FileStack} delta="+38 за месяц" deltaUp />
        <KpiCard label="Медицинских услуг" value={stats.services.toLocaleString("ru-RU")} icon={Stethoscope} />
        <KpiCard label="Новых услуг обнаружено" value={stats.newServices} icon={Sparkles} delta="за неделю" deltaUp />
      </div>

      <div className="kpi-grid mb-16">
        <KpiCard label="Повышения цен" value={stats.increases} icon={TrendingUp} hint="за 30 дней" />
        <KpiCard label="Снижения цен" value={stats.decreases} icon={TrendingDown} hint="за 30 дней" />
        <KpiCard label="Подозрительные изменения" value={stats.suspicious} icon={AlertTriangle} hint="требуют проверки" />
        <KpiCard label="Индекс цен сети" value="107.6" icon={ArrowUpRight} delta="+7.6%" deltaUp hint="к январю" />
      </div>

      <div className="grid mb-16" style={{ gridTemplateColumns: "1.6fr 1fr" }}>
        <Panel title="Индекс цен по сети" sub="Динамика средневзвешенной цены, янв–июн 2026" pad={false}>
          <PriceIndexChart />
        </Panel>
        <Panel title="Объём загрузок" sub="Прайс-листов в месяц" pad={false}>
          <UploadVolumeChart />
        </Panel>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1.4fr" }}>
        <ActivityFeed />
        <RecentUploadsTable />
      </div>
    </div>
  );
}
