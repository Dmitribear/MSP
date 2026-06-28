import type { ActivityItem } from "../types/domain";

export const activity: ActivityItem[] = [
  {
    id: "a1",
    kind: "upload",
    text: "Медикер Central загрузил новый прайс-лист",
    meta: "410 услуг • xlsx",
    time: "12 мин назад",
  },
  {
    id: "a2",
    kind: "increase",
    text: "Резкий рост цены: МРТ головного мозга +28%",
    meta: "Медцентр «Эмирмед»",
    time: "34 мин назад",
  },
  {
    id: "a3",
    kind: "new",
    text: "Обнаружено 6 новых услуг",
    meta: "Медикер Central",
    time: "1 ч назад",
  },
  {
    id: "a4",
    kind: "normalize",
    text: "Нормализовано 312 услуг к каталогу",
    meta: "Клиника «Интертич»",
    time: "2 ч назад",
  },
  {
    id: "a5",
    kind: "insight",
    text: "Средняя цена кардиолога в Алматы выросла на 12%",
    meta: "AI-инсайт",
    time: "3 ч назад",
  },
  {
    id: "a6",
    kind: "error",
    text: "Ошибка распознавания PDF — низкое качество скана",
    meta: "Медцентр «Эмирмед»",
    time: "5 ч назад",
  },
];
