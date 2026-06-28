import type { NotificationItem } from "../types/domain";

export const notifications: NotificationItem[] = [
  {
    id: "n1",
    kind: "increase",
    title: "Крупное повышение цены",
    body: "МРТ головного мозга вырос на 28% в «Эмирмед». Превышен порог 15%.",
    time: "34 мин назад",
    read: false,
  },
  {
    id: "n2",
    kind: "new",
    title: "Новые услуги обнаружены",
    body: "6 новых услуг добавлено в прайс Медикер Central.",
    time: "1 ч назад",
    read: false,
  },
  {
    id: "n3",
    kind: "error",
    title: "Ошибка обработки файла",
    body: "Не удалось распознать emirmed_scan_prices.pdf — низкое качество скана.",
    time: "5 ч назад",
    read: false,
  },
  {
    id: "n4",
    kind: "complete",
    title: "Обработка завершена",
    body: "sunkar_prices_2026Q2.xlsx успешно сохранён. 248 услуг.",
    time: "вчера, 08:40",
    read: true,
  },
  {
    id: "n5",
    kind: "increase",
    title: "Крупное повышение цены",
    body: "КТ грудной клетки вырос на 23% в «Достар Мед».",
    time: "вчера, 17:22",
    read: true,
  },
  {
    id: "n6",
    kind: "complete",
    title: "Нормализация завершена",
    body: "312 услуг сопоставлено с эталонным каталогом для «Интертич».",
    time: "2 дня назад",
    read: true,
  },
];

export const notificationRules: Array<{
  title: string;
  description: string;
  enabled: boolean;
}> = [
  { title: "Крупные повышения цен", description: "Порог: изменение более 15%", enabled: true },
  { title: "Новые услуги", description: "При появлении услуг, которых не было ранее", enabled: true },
  { title: "Ошибки обработки", description: "Сбой парсинга, валидации или OCR", enabled: true },
  { title: "Завершение загрузки", description: "Файл успешно сохранён", enabled: false },
  { title: "Подозрительные паттерны", description: "Аномальное поведение прайсинга клиники", enabled: true },
];
