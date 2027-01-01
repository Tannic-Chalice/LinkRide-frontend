import {afterEach, beforeEach, describe, expect, it} from '@jest/globals';

import {closeApp, openLoggedIn, press, reset, text, type} from '../testUtils/app';
import {booking, called, state} from '../testUtils/backend';

beforeEach(reset);
afterEach(closeApp);

const PAID = '/bookings/b-1/paid';

describe('the rider', () => {
  const arrive = async () => {
    await openLoggedIn('riding', backend => {
      const mine = booking('b-1', 'Chirag H', 'CHECKED_IN');
      mine.ride.status = 'IN_PROGRESS';
      backend.bookings.push(mine);
    });
    await press('Trips');
    await press('View ride');
    await press('I have arrived');
  };

  it('says they paid by UPI, with the transaction ID', async () => {
    await arrive();
    await type('Transaction ID (optional)', '123456789012');
    await press('I paid by UPI');
    expect(called('POST', PAID)[0].body).toEqual({
      method: 'UPI',
      reference: '123456789012',
    });
  });

  it('says they paid cash', async () => {
    await arrive();
    await press('I paid cash');
    expect(called('POST', PAID)[0].body).toEqual({method: 'CASH'});
  });

  it('leaves out a transaction ID that is not 12 digits', async () => {
    await arrive();
    await type('Transaction ID (optional)', '1234');
    await press('I paid by UPI');
    expect(called('POST', PAID)[0].body).toEqual({method: 'UPI'});
  });

  it('is asked again when the driver has not received it', async () => {
    await openLoggedIn('riding', backend => {
      const mine = booking('b-1', 'Chirag H', 'COMPLETED');
      mine.riderPaidAt = new Date().toISOString();
      mine.paymentDisputedAt = new Date().toISOString();
      backend.bookings.push(mine);
    });
    await press('Trips');
    const date = new Date(state.bookings[0].pickupTime);
    const month = date.toLocaleString('en-US', {month: 'short'});
    await press(`${date.getDate()} ${month}, To RVCE, with Priya, ₹42`);
    expect(text()).toContain('not received');
    expect(text()).toContain('Pay Priya');
    await press('I paid cash');
    expect(called('POST', PAID)).toHaveLength(1);
  });
});
