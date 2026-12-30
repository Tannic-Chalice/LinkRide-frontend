import {Alert} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';

import {
  closeApp,
  openLoggedIn,
  press,
  pressAlert,
  text,
  wait,
} from '../testUtils/app';
import {booking, called, state} from '../testUtils/backend';

const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

beforeEach(() => {
  alert.mockClear();
});
afterEach(async () => {
  await closeApp();
  jest.useRealTimers();
});

const openDriver = (...statuses: string[]) =>
  openLoggedIn('driving', backend => {
    backend.received = statuses.map((status, index) =>
      booking(`b-${index + 1}`, ['Aditya Sharma', 'Sneha Rao'][index], status),
    );
  });

const enterCode = async (code: string) => {
  for (const digit of code) {
    await press(digit);
  }
  await press('Confirm pickup');
};

it('answers the people who ask for a seat', async () => {
  await openDriver('PENDING', 'PENDING');
  expect(text()).toContain('2 people\nwant in.');
  await press('See requests');
  // The newest card is last on the screen.
  await press('Take them');
  await press('No, sorry');
  expect(state.received.map(({status}) => status).sort()).toEqual([
    'ACCEPTED',
    'REJECTED',
  ]);
  expect(text()).toContain('Nobody is waiting for an answer.');
});

it('boards a rider with the emailed code', async () => {
  await openDriver('ACCEPTED');
  await press('Your next drive');
  await press('Board riders');
  expect(text()).toContain('0 of 1');
  await press('Show QR');
  await press('Camera trouble? Email a code');
  expect(called('POST', '/bookings/b-1/boarding/otp')).toHaveLength(1);
  await enterCode('111111');
  expect(text()).toContain('That code is wrong. 4 tries left.');
  await enterCode('482107');
  expect(state.received[0].status).toBe('CHECKED_IN');
  expect(text()).toContain('1 of 1');
});

it('drives, ends the ride, collects the money and rates', async () => {
  await openDriver('CHECKED_IN');
  await press('Your next drive');
  await press('Start the ride');
  expect(state.ride.status).toBe('IN_PROGRESS');
  expect(text()).toContain('with Aditya');
  await press('End ride');
  expect(alert).not.toHaveBeenCalled();
  expect(text()).toContain('Waiting');
  await press('Got cash from Aditya');
  expect(text()).toContain('Paid');
  await press('All done');
  await press('Send rating');
  expect(text()).toContain('Tap a star first.');
  await press('5 stars');
  await press('Polite');
  await press('Send rating');
  expect(called('POST', '/bookings/b-1/rating')[0].body).toEqual({
    stars: 5,
    tags: ['Polite'],
  });
});

it('asks before ending a ride that someone never boarded', async () => {
  await openDriver('ACCEPTED');
  await press('Your next drive');
  await press('Start the ride');
  await press('End ride');
  expect(alert.mock.calls[0][1]).toContain('Aditya never boarded');
  expect(state.ride.status).toBe('IN_PROGRESS');
  await pressAlert(alert, 'End ride');
  expect(state.ride.status).toBe('COMPLETED');
});

it('marks a rider as a no-show', async () => {
  await openDriver('ACCEPTED');
  await press('Your next drive');
  await press('Start the ride');
  await press('Aditya not there? Mark no-show');
  await press('Mark as no-show');
  expect(state.received[0].status).toBe('NO_SHOW');
});

it('removes a rider, and cancels the whole ride', async () => {
  await openDriver('ACCEPTED');
  await press('Your next drive');
  await press('Remove');
  await press('Remove from this ride');
  expect(text()).toContain('Nobody has a seat yet.');
  await press('Cancel this ride');
  await press('Cancel the ride');
  expect(state.ride.status).toBe('CANCELLED');
  expect(text()).toContain('None planned');
});

it('tells the driver when location is switched off on the way', async () => {
  jest.useFakeTimers();
  await openDriver('CHECKED_IN');
  await press('Your next drive');
  await press('Start the ride');
  jest
    .mocked(Geolocation.getCurrentPosition)
    .mockImplementation((_, onError) =>
      onError?.({code: 2, TIMEOUT: 3, message: 'Off'} as any),
    );
  await wait(5000);
  expect(text()).not.toContain('Location\nis off');
  await wait(20000);
  expect(text()).toContain('Location\nis off');
});
