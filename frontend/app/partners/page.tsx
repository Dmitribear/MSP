import { InfoPage } from "@/components/static/InfoPage";

export default function PartnersPage() {
  return (
    <InfoPage
      kicker="Partners"
      title="Для клиник и партнеров"
      description="Подключайте официальные прайс-листы, обновляйте услуги и показывайте пациентам актуальные предложения без лишнего шума."
      points={[
        "Официальный источник в Trust Index",
        "Ежедневное обновление цен",
        "Карточка клиники с галереей и услугами",
        "Отчеты по популярным запросам",
      ]}
    />
  );
}
