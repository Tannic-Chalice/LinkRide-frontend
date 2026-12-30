// PLACEHOLDER: sample earnings until the backend can supply them.

export type LedgerPeriod = 'Weekly' | 'Monthly';

export type Ledger = {
  total: number;
  cash: number;
  online: number;
  commission: number;
  convenienceFee: number;
  earnings: number;
};

const COLLECTED: Record<LedgerPeriod, {cash: number; online: number}> = {
  Weekly: {cash: 200, online: 200},
  Monthly: {cash: 800, online: 800},
};

// TODO(backend): load these amounts instead of working them out here.
export const getLedger = async (period: LedgerPeriod): Promise<Ledger> => {
  const {cash, online} = COLLECTED[period];
  const total = cash + online;
  const commission = total * 0.2;
  const convenienceFee = total * 0.025;
  return {
    total,
    cash,
    online,
    commission,
    convenienceFee,
    earnings: total - commission - convenienceFee,
  };
};
