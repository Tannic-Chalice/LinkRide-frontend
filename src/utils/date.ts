export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const pad = (n: number) => String(n).padStart(2, '0');

// For example "16:34".
export const formatTime = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;

// For example "30/12/2026".
export const formatDate = (date: Date) =>
  `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;

// For example "30 Dec 2026 at 16:34".
export const formatDateTime = (date: Date) =>
  `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()} at ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;

export const greeting = (date: Date) => {
  const hour = date.getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  return hour < 17 ? 'Good afternoon' : 'Good evening';
};

// This month and the ones before it, newest first.
export const recentMonths = (from: Date, count: number) =>
  Array.from({length: count}, (_, index) => {
    const date = new Date(from.getFullYear(), from.getMonth() - index, 1);
    return {
      month: date.getMonth(),
      year: date.getFullYear(),
      label: `${MONTHS[date.getMonth()]} ${date.getFullYear()}`,
    };
  });

// Reads a date sent by the backend, which can have more than three decimals on
// the seconds. Not every JavaScript engine accepts those.
export const parseDate = (iso: string) =>
  new Date(iso.replace(/(\.\d{3})\d+/, '$1'));
