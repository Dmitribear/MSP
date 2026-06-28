const kztFmt = new Intl.NumberFormat('ru-RU');

export const fmt = (n: number): string => kztFmt.format(Math.round(n)) + ' ₸';
export const round10 = (n: number): number => Math.round(n / 10) * 10;
export const initials = (name: string): string =>
  name.replace(/[^A-Za-zА-Яа-яЁё]/g, '').slice(0, 2).toUpperCase();
export const termLabel = (days: number): string =>
  days === 0 ? 'в день обращения' : days === 1 ? '1 раб. день' : `${days} раб. дня`;

// legacy
export const formatKzt = (value: number | null): string =>
  value == null ? '—' : fmt(value);
export const formatPercent = (value: number, withSign = true): string => {
  const sign = withSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
};
