export const STATUS_LABELS = {
  new: 'Нова',
  assessment: 'Оцінка',
  approval: 'Погодження',
  in_progress: 'В роботі',
  ready: 'Готово',
  issued: 'Видано',
  cancelled: 'Скасовано',
};

export const STATUS_ORDER = ['new', 'assessment', 'approval', 'in_progress', 'ready', 'issued'];

export const COMPLEXITY_LABELS = { 1: 'Проста', 2: 'Середня', 3: 'Складна' };

/** Підписи кнопок для переходів статусу. */
export const ACTION_LABELS = {
  assessment: 'Взяти на оцінку',
  in_progress: 'Почати роботу',
  ready: 'Позначити готовим',
  issued: 'Видати клієнту',
  cancelled: 'Скасувати заявку',
};

const money = new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium', timeStyle: 'short' });

export const formatPrice = (v) => (v == null ? '—' : money.format(Number(v)));
export const formatDate = (v) => (v ? date.format(new Date(v)) : '—');

export function pluralDays(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} день`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} дні`;
  return `${n} днів`;
}
