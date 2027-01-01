import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';

import {
  closeApp,
  openLoggedIn,
  press,
  reset,
  text,
  wait,
} from '../testUtils/app';
import {booking, state} from '../testUtils/backend';

beforeEach(reset);
afterEach(async () => {
  await closeApp();
  jest.useRealTimers();
});

// A rider who says they have arrived before the driver has ended the ride.
const arriveEarly = async () => {
  jest.useFakeTimers();
  await openLoggedIn('riding', backend => {
    const mine = booking('b-1', 'Chirag H', 'CHECKED_IN');
    mine.ride.status = 'IN_PROGRESS';
    backend.bookings.push(mine);
  });
  await press('Trips');
  await press('View ride');
  await press('I have arrived');
  await press('I paid cash');
};

it('holds the rating until the driver ends the ride', async () => {
  await arriveEarly();
  expect(text()).toContain('Waiting for');
  expect(text()).not.toContain('How was');
  state.bookings[0].status = 'COMPLETED';
  await wait(5000);
  expect(text()).toContain('How was\nPriya?');
});

it('lets the rider leave without waiting', async () => {
  await arriveEarly();
  await press('Skip rating');
  expect(text()).not.toContain('Waiting for');
});
