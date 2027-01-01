import {afterEach, beforeEach, expect, it} from '@jest/globals';

import {
  closeApp,
  findAll,
  openLoggedIn,
  press,
  reset,
  text,
} from '../testUtils/app';
import {MONTHS, parseDate} from '../src/utils/date';
import {booking, state} from '../testUtils/backend';

beforeEach(reset);
afterEach(closeApp);

const openPastRide = async (
  myRating: {stars: number; tags: string[]} | null,
) => {
  await openLoggedIn('riding', backend => {
    const done = booking('b-1', 'Chirag H', 'COMPLETED');
    done.riderPaidAt = done.pickupTime;
    backend.bookings.push(Object.assign(done, {myRating}));
  });
  await press('Trips');
  const date = parseDate(state.bookings[0].pickupTime);
  const given = myRating ? ` · you gave ${myRating.stars}★` : '';
  await press(
    `${date.getDate()} ${
      MONTHS[date.getMonth()]
    }, To RVCE, with Priya${given}, ₹42`,
  );
};

it('shows the rating already given and offers no second one', async () => {
  await openPastRide({stars: 4, tags: ['On time']});
  expect(text()).toContain('You gave 4 stars');
  expect(text()).toContain('On time');
  expect(text()).not.toContain('Send rating');
  expect(findAll('Rate Priya', 'onPress')).toHaveLength(0);
});

it('lets an unrated ride be rated', async () => {
  await openPastRide(null);
  await press('Rate Priya');
  expect(text()).toContain('How was\nPriya?');
});
