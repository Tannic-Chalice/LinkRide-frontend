import {Animated} from 'react-native';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';

import {
  closeApp,
  find,
  openLoggedIn,
  press,
  text,
  wait,
} from '../testUtils/app';
import {TICKET_MS} from '../src/ui/Ticket';
import {booking, called, failures, state} from '../testUtils/backend';

beforeEach(() => {
  jest.useFakeTimers();
  // There is no native driver here, so the ticket would be drawn frame by frame
  // on the fake clock. Its own timer still moves the screen on.
  jest.spyOn(Animated, 'timing').mockReturnValue({
    start: () => {},
    stop: () => {},
    reset: () => {},
  });
});
afterEach(async () => {
  await closeApp();
  jest.useRealTimers();
});

const ask = async () => {
  await openLoggedIn();
  await press('Grab this seat');
  await press('Ask Priya for a seat');
};

it('shows the next ride and asks for a seat on it', async () => {
  await openLoggedIn();
  expect(text()).toContain('Priya Patel');
  expect(text()).toContain('3 min walk to pickup');
  expect(text()).toContain('₹42');
  await press('Grab this seat');
  expect(text()).toContain('KA 04 BS 1234');
  await press('Ask Priya for a seat');
  expect(called('POST', '/rides/ride-1/bookings')[0].body).toMatchObject({
    seatsRequested: 1,
    pickupLabel: 'Nagarbhavi Circle',
    dropLabel: 'RVCE campus',
  });
  expect(text()).toContain('Asked!');
});

it('moves on by itself when the driver says yes', async () => {
  await ask();
  state.bookings[0].status = 'ACCEPTED';
  await wait(6000);
  // The ticket prints with the booking on it, then the screen follows.
  expect(text()).toContain('BOARDING PASS');
  expect(text()).toContain('Nagarbhavi Circle');
  expect(text()).toContain('RVCE campus');
  await press('Skip the ticket');
  expect(text()).toContain('You’re in.');
});

it('shows the confirmed seat once the ticket has printed', async () => {
  await ask();
  state.bookings[0].status = 'ACCEPTED';
  await wait(6000);
  await wait(TICKET_MS);
  expect(text()).toContain('You’re in.');
});

it.each([
  ['REJECTED', 'Not this\ntime'],
  ['EXPIRED', 'Too late\nfor this one'],
  ['CANCELLED', 'Ride\ncancelled'],
])('says so when a request ends as %s', async (status, title) => {
  await ask();
  state.bookings[0].status = status;
  await wait(6000);
  expect(text()).toContain(title);
});

it('takes a request back', async () => {
  await ask();
  await press('Cancel request');
  expect(called('POST', '/bookings/b-9/cancel')).toHaveLength(1);
  expect(text()).toContain('Grab this seat');
});

it('stays on the ride when asking fails', async () => {
  await openLoggedIn();
  failures['POST /rides/ride-1/bookings'] = [409, 'No seats left'];
  await press('Grab this seat');
  await press('Ask Priya for a seat');
  expect(text()).toContain('No seats left');
  expect(text()).not.toContain('Asked!');
});

it('searches the other way for rides home', async () => {
  await openLoggedIn();
  await press('Home');
  const searches = called('POST', '/rides/search');
  expect(searches[searches.length - 1].body).toMatchObject({
    origin: {name: 'RVCE campus'},
    destination: {name: 'Nagarbhavi Circle'},
  });
});

it('says when there are no rides', async () => {
  await openLoggedIn('riding', backend => {
    backend.matches = [];
  });
  expect(text()).toContain('No rides\nyet');
  expect(find('Pick another time', 'onPress')).toBeTruthy();
});

it('cancels a confirmed seat from Trips, with a reason', async () => {
  await openLoggedIn('riding', backend => {
    backend.bookings = [booking('b-1', 'Chirag H', 'ACCEPTED')];
  });
  await press('Trips');
  await press('Cancel');
  await press('Running late');
  await press('Yes, cancel it');
  expect(called('POST', '/bookings/b-1/cancel')[0].body).toEqual({
    reason: 'Running late',
  });
  expect(text()).toContain('Nothing\nbooked');
});
