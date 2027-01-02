import {parseDate} from './date';

const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const toDate = (date: Date | string) =>
  typeof date === 'string' ? parseDate(date) : date;

// For example "8:10".
export const clock = (value: Date | string) => {
  const date = toDate(value);
  return `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(
    2,
    '0',
  )}`;
};

// For example "today", "tomorrow", "Friday" or "12 January".
export const day = (value: Date | string) => {
  const date = toDate(value);
  const away = Math.round(
    (startOfDay(date) - startOfDay(new Date())) / 86400000,
  );
  if (away === 0) {
    return 'today';
  }
  if (away === 1) {
    return 'tomorrow';
  }
  if (away === -1) {
    return 'yesterday';
  }
  return away > 1 && away < 7 ? DAYS[date.getDay()] : longDate(date);
};

export const longDate = (value: Date | string) =>
  toDate(value).toLocaleDateString('en-IN', {day: 'numeric', month: 'long'});

export const partOfDay = (value: Date | string) => {
  const hour = toDate(value).getHours();
  if (hour < 5 || hour > 20) {
    return 'night';
  }
  if (hour < 12) {
    return 'morning';
  }
  return hour < 17 ? 'afternoon' : 'evening';
};

// For example "tomorrow morning" or "tonight".
export const dayPart = (value: Date | string) => {
  const text = `${day(value)} ${partOfDay(value)}`;
  return text === 'today night' ? 'tonight' : text.replace('today', 'this');
};

// How long ago, for example "Now", "5m", "2h" or "3d".
export const ago = (date: Date) => {
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) {
    return 'Now';
  }
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours}h` : `${Math.floor(hours / 24)}d`;
};

export const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const first = (name: string) => name.trim().split(' ')[0];

export const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? '' : 's'}`;

// Rupees, for example "₹1,240".
export const money = (amount: number | null | undefined) =>
  amount == null
    ? '₹–'
    : `₹${Math.round(amount)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

export const walk = (meters: number) =>
  `${Math.max(1, Math.round(meters / 80))} min walk`;

// How a rider gets to where they are picked up. Older servers only send the
// distance.
export const getThere = (match: {
  meetBy?: 'WALK' | 'AUTO';
  meetMinutes?: number;
  walkToPickupMeters: number;
}) =>
  match.meetBy
    ? `${match.meetBy === 'AUTO' ? 'Auto' : 'Walk'} ${match.meetMinutes} min`
    : walk(match.walkToPickupMeters);

export const minutesUntil = (value: Date | string) =>
  Math.max(1, Math.round((toDate(value).getTime() - Date.now()) / 60000));

// For example "Priya, Aditya and Chirag".
export const list = (names: string[]) =>
  names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
