import { InfoPage } from "@/components/static/InfoPage";

export default function SupportPage() {
  return (
    <InfoPage
      kicker="Support"
      title="Поддержка пользователей и клиник"
      description="Помогаем уточнить цены, исправить информацию и настроить уведомления о снижении стоимости услуг."
      points={[
        "Email: hello@medserviceprice.kz",
        "Телефон: +7 (727) 123-45-67",
        "Ответы по подпискам и избранному",
        "Помощь с профилем и сохраненными сравнениями",
      ]}
    />
  );
}
