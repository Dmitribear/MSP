import { InfoPage } from "@/components/static/InfoPage";

export default function CompanyPage() {
  return (
    <InfoPage
      kicker="Company"
      title="Мы делаем выбор клиники понятным"
      description="MedServicePrice.kz собирает цены, проверяет источники и показывает, почему конкретная клиника подходит именно под ваш запрос."
      points={[
        "Clinic Trust Index для каждой клиники",
        "Умные рекомендации после поиска",
        "Проверенные цены и история изменений",
        "Прозрачные источники и быстрые маршруты",
      ]}
    />
  );
}
