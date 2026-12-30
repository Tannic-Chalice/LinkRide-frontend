// PLACEHOLDER: a pretend wallet kept in memory, reset when the app restarts.
// No real payment is made. Replace these functions when the backend is ready.

export type Transaction = {
  id: string;
  title: string;
  // Rupees: positive for money in, negative for money out.
  amount: number;
  date: Date;
};

export type Payee = {
  name: string;
  upiId: string;
};

export type Account = {
  id: 'wallet' | 'bank';
  name: string;
  balance: number;
};

export type Receipt = {
  title: string;
  amount: number;
  method: string;
  upiId: string;
  // ISO date, so that it can be passed between screens.
  date: string;
};

const BANK_BALANCE = 4000;

const daysAgo = (days: number) => new Date(Date.now() - days * 86400000);

let transactions: Transaction[] = [
  {id: '2', title: 'Fuel', amount: -100, date: daysAgo(1)},
  {id: '1', title: 'Wallet deposit', amount: 500, date: daysAgo(3)},
];

const record = (title: string, amount: number) => {
  const date = new Date();
  transactions = [
    {id: String(transactions.length + 1), title, amount, date},
    ...transactions,
  ];
};

// TODO(backend): load the user's transactions, newest first.
export const getTransactions = async (): Promise<Transaction[]> => transactions;

// TODO(backend): load the user's balance.
export const getBalance = async (): Promise<number> =>
  transactions.reduce((total, {amount}) => total + amount, 0);

// TODO(backend): start a real UPI payment.
export const deposit = async (
  amount: number,
  upiId: string,
): Promise<Receipt> => {
  record('Wallet deposit', amount);
  return {
    title: 'Wallet deposit',
    amount,
    method: 'UPI',
    upiId,
    date: new Date().toISOString(),
  };
};

// TODO(backend): read the payee from the QR code that the camera scanned.
export const scanSampleQr = async (): Promise<Payee> => ({
  name: 'Rahul',
  upiId: 'rahul@samplebank',
});

// TODO(backend): load the user's linked accounts.
export const getAccounts = async (): Promise<Account[]> => [
  {id: 'wallet', name: 'LinkRide Wallet', balance: await getBalance()},
  {id: 'bank', name: 'Bank A/c linked on UPI', balance: BANK_BALANCE},
];

// TODO(backend): make the payment. A real UPI PIN must be entered in the bank's
// own secure page, and must never pass through this app.
export const pay = async (
  payee: Payee,
  amount: number,
  account: Account,
): Promise<Receipt> => {
  if (amount > account.balance) {
    throw new Error('There is not enough money in this account.');
  }
  if (account.id === 'wallet') {
    record(`Paid ${payee.name}`, -amount);
  }
  return {
    title: `Paid ${payee.name}`,
    amount,
    method: account.name,
    upiId: payee.upiId,
    date: new Date().toISOString(),
  };
};
