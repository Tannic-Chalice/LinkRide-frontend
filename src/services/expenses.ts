// PLACEHOLDER: sample income and expenses until the backend can supply them.

export type Entry = {
  id: string;
  title: string;
  note: string;
  // Rupees: positive for income, negative for an expense.
  amount: number;
  date: Date;
};

const ago = (days: number, hours = 0) =>
  new Date(Date.now() - (days * 24 + hours) * 3600000);

let entries: Entry[] = [
  {id: '1', title: 'Fuel', note: 'Petrol', amount: -120, date: ago(0, 1)},
  {id: '2', title: 'Parking', note: 'College', amount: -20, date: ago(1)},
  {id: '3', title: 'Ride income', note: '3 rides', amount: 380, date: ago(2)},
  {id: '4', title: 'Service', note: 'Oil change', amount: -350, date: ago(5)},
  {id: '5', title: 'Ride income', note: '8 rides', amount: 680, date: ago(8)},
  {id: '6', title: 'Fuel', note: 'Petrol', amount: -200, date: ago(12)},
  {id: '7', title: 'Fuel', note: 'Petrol', amount: -250, date: ago(35)},
  {id: '8', title: 'Ride income', note: '9 rides', amount: 540, date: ago(40)},
];

// TODO(backend): load the user's income and expenses, newest first.
export const getEntries = async (): Promise<Entry[]> => entries;

export const EXPENSE_CATEGORIES = [
  'Fuel',
  'Parking',
  'Repairing',
  'Service',
  'Food',
  'Other',
];
export const PAYMENT_METHODS = ['UPI', 'Cash', 'Card'];

type NewExpense = {
  amount: number;
  category: string;
  note: string;
};

// TODO(backend): save the expense.
export const addExpense = async ({
  amount,
  category,
  note,
}: NewExpense): Promise<void> => {
  entries = [
    {
      id: String(entries.length + 1),
      title: category,
      note,
      amount: -amount,
      date: new Date(),
    },
    ...entries,
  ];
};

export type EntryType = 'Income' | 'Expense';
export type EntrySort = 'Highest' | 'Lowest' | 'Newest' | 'Oldest';

export type ExpenseFilter = {
  type: EntryType | null;
  sort: EntrySort;
  // Empty means every category.
  categories: string[];
};

export const DEFAULT_FILTER: ExpenseFilter = {
  type: null,
  sort: 'Newest',
  categories: [],
};

const COMPARE: Record<EntrySort, (a: Entry, b: Entry) => number> = {
  Highest: (a, b) => Math.abs(b.amount) - Math.abs(a.amount),
  Lowest: (a, b) => Math.abs(a.amount) - Math.abs(b.amount),
  Newest: (a, b) => b.date.getTime() - a.date.getTime(),
  Oldest: (a, b) => a.date.getTime() - b.date.getTime(),
};

export const applyFilter = (
  items: Entry[],
  {type, sort, categories}: ExpenseFilter,
): Entry[] =>
  items
    .filter(
      ({title, amount}) =>
        (type === null || (type === 'Income') === amount > 0) &&
        (categories.length === 0 || categories.includes(title)),
    )
    .sort(COMPARE[sort]);

export type ChartRange = 'Today' | 'Week' | 'Month' | 'Year';

const HOUR = 3600000;
const BUCKETS: Record<ChartRange, {count: number; size: number}> = {
  Today: {count: 8, size: 3 * HOUR},
  Week: {count: 7, size: 24 * HOUR},
  Month: {count: 6, size: 5 * 24 * HOUR},
  Year: {count: 12, size: (365 / 12) * 24 * HOUR},
};

// How much was spent in each part of the range, oldest first.
export const spendByRange = (
  items: Entry[],
  range: ChartRange,
  now = Date.now(),
): number[] => {
  const {count, size} = BUCKETS[range];
  const totals: number[] = new Array(count).fill(0);
  items.forEach(({amount, date}) => {
    const age = Math.floor((now - date.getTime()) / size);
    if (amount < 0 && age >= 0 && age < count) {
      totals[count - 1 - age] -= amount;
    }
  });
  return totals;
};
