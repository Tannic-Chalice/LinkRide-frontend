import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';

import {forgetAll, keeper, recall, restore} from '../src/services/cache';
import {
  closeApp,
  openApp,
  openLoggedIn,
  press,
  reset,
  text,
} from '../testUtils/app';
import {called} from '../testUtils/backend';

beforeEach(reset);
afterEach(async () => {
  await closeApp();
  hangUp.forEach(end => end());
  hangUp = [];
});

// A server that never answers, so anything on screen was already on the phone.
let hangUp: (() => void)[] = [];
const stopServer = () => {
  global.fetch = jest.fn(
    () => new Promise((_, fail) => hangUp.push(() => fail(new Error('gone')))),
  ) as unknown as typeof fetch;
};

it('fetches Trips and Me before they are tapped', async () => {
  await openLoggedIn();
  expect(called('GET', '/bookings/mine')).not.toHaveLength(0);
  expect(called('GET', '/vehicles/mine')).toHaveLength(1);

  stopServer();
  await press('Trips');
  expect(text()).not.toContain('One\nmoment');
  await press('Me');
  expect(text()).not.toContain('One\nmoment');
});

it('shows the last screen straight after the app is reopened', async () => {
  await openLoggedIn();
  await closeApp();
  stopServer();
  await openApp();
  expect(text()).not.toContain('Finding\nseats');
});

it('keeps dates as dates across a restart', async () => {
  keeper('list')([{date: new Date('2026-07-01T10:00:00Z')}]);
  await restore();
  expect(recall<{date: Date}[]>('list')![0].date.getTime()).toBe(
    Date.parse('2026-07-01T10:00:00Z'),
  );
});

it('does not keep an answer that arrives after logging out', async () => {
  const keep = keeper('trips');
  await forgetAll();
  keep({someone: 'else'});
  expect(recall('trips')).toBeUndefined();
  await restore();
  expect(recall('trips')).toBeUndefined();
});
