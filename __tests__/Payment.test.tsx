import {afterEach, beforeEach, describe, expect, it} from '@jest/globals';

import QRCode from 'react-native-qrcode-svg';

import {upiLink} from '../src/utils/upi';
import {
  closeApp,
  find,
  findAll,
  openLoggedIn,
  press,
  reset,
  shown,
  text,
  type,
} from '../testUtils/app';
import {booking, called, state} from '../testUtils/backend';

beforeEach(reset);
afterEach(closeApp);

const PAID = '/bookings/b-1/paid';
const dayAgo = () => new Date(Date.now() - 25 * 3600000).toISOString();

describe('the rider', () => {
  const arrive = async () => {
    await openLoggedIn('riding', backend => {
      const mine = booking('b-1', 'Chirag H', 'CHECKED_IN');
      mine.ride.status = 'IN_PROGRESS';
      backend.bookings.push(mine);
    });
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
      mine.pickupTime = dayAgo();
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

describe('the UPI link', () => {
  it('encodes each value', () => {
    expect(upiLink('a@okbank', 'Chirag H', 42)).toBe(
      'upi://pay?pa=a%40okbank&pn=Chirag%20H&am=42&cu=INR&tn=LinkRide',
    );
  });

  it('leaves out an unknown amount', () => {
    expect(upiLink('a@okbank', 'Chirag H', null)).toBe(
      'upi://pay?pa=a%40okbank&pn=Chirag%20H&cu=INR&tn=LinkRide',
    );
  });
});

describe('the driver', () => {
  const collect = async (upiId: string | null = 'a@okbank') => {
    await openLoggedIn('driving', backend => {
      backend.profile.upiId = upiId;
      const claimed = booking('b-1', 'Asha Rao', 'CHECKED_IN');
      claimed.riderPaidAt = new Date().toISOString();
      claimed.paymentMethod = 'UPI';
      const waiting = booking('b-2', 'Ravi Kumar', 'CHECKED_IN');
      waiting.fareEstimate = 30;
      backend.received.push(claimed, waiting);
    });
    await press('Your next drive');
    await press('Start the ride');
    await press('End ride');
  };
  const codes = () => shown(QRCode).map(code => code.props.value);

  it('shows one rider at a time a QR with their fare', async () => {
    await collect();
    expect(codes()).toEqual([]);
    await press('Asha Rao');
    expect(codes()).toEqual([upiLink('a@okbank', 'Chirag H', 42)]);
    await press('Ravi Kumar');
    expect(codes()).toEqual([upiLink('a@okbank', 'Chirag H', 30)]);
  });

  it('is sent to add a UPI ID before there is a QR', async () => {
    await collect(null);
    await press('Asha Rao');
    expect(codes()).toEqual([]);
    await press('Add your UPI ID');
    expect(find('UPI ID (optional)', 'onChangeText')).toBeTruthy();
  });

  it('confirms or questions each rider', async () => {
    await collect();
    expect(text()).toContain('Says they paid by UPI');
    expect(findAll('Got it from Asha', 'onPress').length).toBeGreaterThan(0);
    expect(findAll('Got it from Ravi', 'onPress').length).toBeGreaterThan(0);
    expect(findAll('Not received from Ravi', 'onPress')).toHaveLength(0);
    await press('Not received from Asha');
    expect(called('POST', '/bookings/b-1/payment-not-received')).toHaveLength(
      1,
    );
    expect(text()).toContain('Disputed');
    await press('Got it from Asha');
    expect(called('POST', '/bookings/b-1/payment-received')).toHaveLength(1);
    expect(text()).toContain('Paid');
    expect(text()).not.toContain('Disputed');
  });

  it('saves a UPI ID in My details', async () => {
    await openLoggedIn('riding');
    await press('Me');
    await press('My details');
    await type('UPI ID (optional)', ' chirag@okbank ');
    await press('Save');
    expect(called('PATCH', '/users/me')[0].body.upiId).toBe('chirag@okbank');
  });

  it('opens the Collect screen from a payment notification', async () => {
    await openLoggedIn('riding', backend => {
      const done = booking('b-1', 'Asha Rao', 'COMPLETED');
      done.pickupTime = dayAgo();
      backend.received.push(done);
      backend.notifications[0] = {
        ...backend.notifications[0],
        title: 'Asha Rao says they paid',
        type: 'PAYMENT_CLAIMED',
        category: 'RIDE',
        relatedEntityType: 'BOOKING',
        relatedEntityId: 'b-1',
      };
    });
    await press('Updates');
    await press('Asha Rao says they paid. Your seat is confirmed.');
    expect(text()).toContain('Collect');
  });
});
