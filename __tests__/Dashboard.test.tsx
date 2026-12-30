import {Alert} from 'react-native';
import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act} from 'react-test-renderer';

import {
  applyFilter,
  DEFAULT_FILTER,
  Entry,
  spendByRange,
} from '../src/services/expenses';
import {getLedger} from '../src/services/ledger';
import {closeApp, find, press, signIn, text, type} from '../testUtils/app';

const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

describe('in the app', () => {
  beforeEach(async () => {
    alert.mockClear();
    await signIn();
  });
  afterEach(closeApp);

  it('opens All Trips and starts a trip from it', async () => {
    await press('All Trips');
    expect(text()).toContain('You have no ride history yet');
    await press('Ride now');
    expect(text()).toContain('Find Location to Ride');
  });

  it('declines one rider, then drives and rates another', async () => {
    await press('Jobs');
    await press('Decline Rahul');
    expect(text()).not.toContain('Rahul');

    await press('Contact Priya');
    await press('Confirm');
    await act(async () =>
      find('Finish the ride', 'onAccessibilityAction')
        .props //
        .onAccessibilityAction(),
    );
    await press('Submit Review');
    expect(alert).toHaveBeenLastCalledWith(
      'Choose a rating',
      expect.any(String),
    );
    await press('4 stars');
    await press('Submit Review');
    expect(alert).toHaveBeenLastCalledWith('Thank you', expect.any(String));

    await press('Jobs');
    expect(text()).not.toContain('Priya');
    expect(text()).toContain('Arjun');
  });

  it('switches the Ledger period', async () => {
    await press('Ledger');
    expect(text()).toContain('Hello Test Student');
    expect(text()).toContain('₹ 1240');
    await press('Showing Monthly. Change period');
    expect(text()).toContain('₹ 310');
  });

  it('adds an expense and filters for it', async () => {
    await press('Expenses');
    await press('Add your new expense');
    await press('Continue');
    expect(alert).toHaveBeenLastCalledWith(
      'Complete the expense',
      expect.any(String),
    );
    await type('Amount', '80');
    await press('Category');
    await press('Repairing');
    await type('Description', 'Tyre change');
    await press('Paid with');
    await press('UPI');
    await press('Continue');
    expect(text()).toContain('Tyre change');

    await press('Filter');
    await press('Income');
    await press('Apply');
    expect(text()).not.toContain('Tyre change');
  });

  it('opens a chat and sends a message', async () => {
    await press('Chats');
    await press('Groups');
    expect(text()).not.toContain('Arjun');
    await press('All chats');
    await press('Chat with Priya');
    await type('Message', 'On my way');
    await press('Send');
    expect(text()).toContain('On my way');
    await press('Back');
    await press('Calls');
    expect(text()).toContain('Missed');
  });

  it('opens Notifications', async () => {
    await press('Notifications');
    expect(text()).toContain('No Notifications');
  });
});

describe('calculations', () => {
  const now = Date.UTC(2026, 0, 31);
  const entry = (amount: number, daysAgo: number, title = ''): Entry => ({
    id: `${amount}`,
    title,
    note: '',
    amount,
    date: new Date(now - daysAgo * 86400000),
  });

  it('adds up the ledger', async () => {
    expect(await getLedger('Monthly')).toEqual({
      total: 1600,
      cash: 800,
      online: 800,
      commission: 320,
      convenienceFee: 40,
      earnings: 1240,
    });
  });

  it('groups spending for the chart', () => {
    expect(
      spendByRange([entry(-50, 0), entry(-30, 6), entry(90, 1)], 'Week', now),
    ).toEqual([30, 0, 0, 0, 0, 0, 50]);
  });

  it('filters and sorts expenses', () => {
    const items = [entry(-50, 2, 'Fuel'), entry(90, 1), entry(-70, 0, 'Food')];
    const amounts = (filter: object) =>
      applyFilter(items, {...DEFAULT_FILTER, ...filter}).map(i => i.amount);
    expect(amounts({})).toEqual([-70, 90, -50]);
    expect(amounts({sort: 'Highest'})).toEqual([90, -70, -50]);
    expect(amounts({type: 'Expense', sort: 'Lowest'})).toEqual([-50, -70]);
    expect(amounts({categories: ['Fuel']})).toEqual([-50]);
  });
});
