import { Priority } from '../types';

export const UZBEK_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
];

export const UZBEK_MONTHS_SHORT = [
  'Yan',
  'Fev',
  'Mar',
  'Apr',
  'May',
  'Iyn',
  'Iyl',
  'Avg',
  'Sen',
  'Okt',
  'Noy',
  'Dek',
];

export const UZBEK_WEEKDAYS = [
  'Yakshanba',
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
];

// Monday-first weekday headers for calendar matching Uzbek UI
export const UZBEK_WEEKDAYS_SHORT_MON = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'];

export function toISODateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  return toISODateString(new Date());
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toISODateString(dt);
}

export function formatUzbekFullDate(date: Date = new Date()): string {
  const day = date.getDate();
  const month = UZBEK_MONTHS[date.getMonth()];
  const weekday = UZBEK_WEEKDAYS[date.getDay()];
  const year = date.getFullYear();
  return `${day} ${month}, ${year} · ${weekday}`;
}

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TF';
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function formatUzbekShortDate(isoDate: string): string {
  if (!isoDate) return 'Muddatsiz';
  const today = getTodayISO();
  const tomorrow = addDaysISO(today, 1);
  const yesterday = addDaysISO(today, -1);

  if (isoDate === today) return 'Bugun';
  if (isoDate === tomorrow) return 'Ertaga';
  if (isoDate === yesterday) return 'Kecha';

  const [, m, d] = isoDate.split('-').map(Number);
  if (!m || !d) return isoDate;
  return `${d}-${UZBEK_MONTHS_SHORT[m - 1]}`;
}

export function formatUzbekDateLong(isoDate: string): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const weekday = UZBEK_WEEKDAYS[dt.getDay()];
  return `${d}-${UZBEK_MONTHS[m - 1]}, ${weekday}`;
}

export function isOverdue(isoDate: string, completed: boolean): boolean {
  if (!isoDate || completed) return false;
  return isoDate < getTodayISO();
}

export function getUzbekGreeting(hour: number = new Date().getHours()): string {
  if (hour >= 5 && hour < 12) return 'Xayrli tong';
  if (hour >= 12 && hour < 18) return 'Xayrli kun';
  if (hour >= 18 && hour < 22) return 'Xayrli kech';
  return 'Xayrli tun';
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Past',
  medium: "O'rtacha",
  high: 'Yuqori',
};

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function formatReminderLabel(reminderAt: string): string {
  if (!reminderAt) return '';
  const [datePart, timePart] = reminderAt.split('T');
  if (!datePart || !timePart) return reminderAt;
  return `${formatUzbekShortDate(datePart)}, ${timePart.slice(0, 5)}`;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
