import {AppState, AppStateStatus} from 'react-native';
import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';

import {Booking, Ride} from '../src/services/rides';
import {liveTrip} from '../src/utils/liveTrip';
import {
  closeApp,
  openLoggedIn,
  press,
  reset,
  text,
  wait,
} from '../testUtils/app';
import {booking, state} from '../testUtils/backend';

const NOW = Date.parse('2026-06-01T10:00:00Z');
const at = (minutes: number) => new Date(NOW + minutes * 60000).toISOString();

type Change = Partial<ReturnType<typeof booking>> & {rideStatus?: string};

const seat = (status: string, {rideStatus, ...change}: Change = {}) => {
  const made = booking('b-1', 'Chirag H', status);
  made.pickupTime = at(-10);
  made.ride.status = rideStatus ?? 'SCHEDULED';
  return Object.assign(made, change) as unknown as Booking;
};
const drive = (status: string, minutes = 60) =>
  ({rideId: 'ride-1', status, departureTime: at(minutes)} as Ride);

const trip = (mine: Booking[], received: Booking[] = [], rides: Ride[] = []) =>
  liveTrip(mine, received, rides, NOW);

const rider = (name: string) => ({name, params: {bookingId: 'b-1'}});
const driver = (name: string) => ({name, params: {rideId: 'ride-1'}});

describe('the live trip', () => {
  it('is the ride you are driving', () => {
    expect(trip([], [], [drive('IN_PROGRESS')])).toEqual(driver('Driving'));
  });

  it('is the car you are in', () => {
    expect(trip([seat('CHECKED_IN')])).toEqual(rider('InRide'));
  });

  it('is the driver on the way to you', () => {
    const mine = seat('ACCEPTED', {
      rideStatus: 'IN_PROGRESS',
      pickupTime: at(90),
    });
    expect(trip([mine])).toEqual(rider('OnTheWay'));
  });

  it('is a ride you still owe for, or that is disputed', () => {
    expect(trip([seat('COMPLETED')])).toEqual(rider('Arrived'));
    const disputed = seat('COMPLETED', {
      riderPaidAt: at(-1),
      paymentDisputedAt: at(0),
    });
    expect(trip([disputed])).toEqual(rider('Arrived'));
    expect(trip([seat('COMPLETED', {riderPaidAt: at(-1)})])).toBeUndefined();
  });

  it('is a drive with payments left to confirm', () => {
    expect(trip([], [seat('COMPLETED', {riderPaidAt: at(-1)})])).toEqual(
      driver('CollectPayment'),
    );
    expect(
      trip([], [seat('COMPLETED', {paymentReceivedAt: at(-1)})]),
    ).toBeUndefined();
  });

  it('is a drive with riders leaving within 30 minutes', () => {
    expect(trip([], [seat('ACCEPTED')], [drive('SCHEDULED', 29)])).toEqual(
      driver('TripDetails'),
    );
    expect(trip([], [], [drive('SCHEDULED', 29)])).toBeUndefined();
    expect(
      trip([], [seat('ACCEPTED')], [drive('SCHEDULED', 31)]),
    ).toBeUndefined();
  });

  it('is a pickup within 30 minutes', () => {
    expect(trip([seat('ACCEPTED', {pickupTime: at(29)})])).toEqual(
      rider('OnTheWay'),
    );
    expect(trip([seat('ACCEPTED', {pickupTime: at(31)})])).toBeUndefined();
  });

  it('forgets a ride that never started', () => {
    expect(trip([seat('ACCEPTED', {pickupTime: at(-61)})])).toBeUndefined();
    expect(
      trip([], [seat('ACCEPTED')], [drive('SCHEDULED', -61)]),
    ).toBeUndefined();
  });

  it('puts driving ahead of a payment owed', () => {
    expect(trip([seat('COMPLETED')], [], [drive('IN_PROGRESS')])).toEqual(
      driver('Driving'),
    );
  });

  it('stops asking about payment a day after pickup', () => {
    const old = {pickupTime: at(-25 * 60)};
    expect(trip([seat('COMPLETED', old)])).toBeUndefined();
    expect(trip([], [seat('COMPLETED', old)])).toBeUndefined();
  });
});

describe('opening the app', () => {
  let comeBack: (() => Promise<void>)[] = [];

  beforeEach(async () => {
    const listeners: ((next: AppStateStatus) => void)[] = [];
    jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_, listener) => {
        listeners.push(listener);
        return {remove: () => {}} as any;
      });
    comeBack = [
      async () => {
        listeners.forEach(listener => listener('active'));
        await wait(0);
      },
    ];
    jest.useFakeTimers();
    await reset();
  });
  afterEach(async () => {
    await closeApp();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });
  const returnToFront = () => comeBack[0]();

  const aboard = (backend: typeof state) => {
    const mine = booking('b-1', 'Chirag H', 'CHECKED_IN');
    mine.ride.status = 'IN_PROGRESS';
    backend.bookings.push(mine);
  };
  const inCar = () => text().includes('Share my trip');

  it('lands on the trip, and Back leaves a way to it', async () => {
    await openLoggedIn('riding', aboard);
    await wait(0);
    expect(inCar()).toBe(true);
    await press('Back');
    await wait(0);
    expect(text()).toContain('Back to your trip');
    await press('Back to your trip');
    await wait(0);
    expect(inCar()).toBe(true);
  });

  it('returns to the trip when the app comes back on Home', async () => {
    await openLoggedIn('riding');
    await wait(0);
    aboard(state);
    await returnToFront();
    expect(inCar()).toBe(true);
  });

  it('leaves any other screen alone', async () => {
    await openLoggedIn('riding');
    await wait(0);
    await press('Me');
    await press('My details');
    aboard(state);
    await returnToFront();
    expect(inCar()).toBe(false);
  });

  it('opens on Home when the server cannot be reached', async () => {
    await openLoggedIn('riding', backend => {
      aboard(backend);
      const answer = global.fetch;
      global.fetch = jest.fn(async (url: any, options: any) => {
        if (String(url).includes('/bookings/mine')) {
          throw new TypeError('Network request failed');
        }
        return answer(url, options);
      }) as unknown as typeof fetch;
    });
    await wait(0);
    expect(inCar()).toBe(false);
    expect(text()).toContain('Grab this seat');
  });

  const slowBookings = (backend: typeof state) => {
    aboard(backend);
    const answer = global.fetch;
    global.fetch = jest.fn(async (url: any, options: any) => {
      if (String(url).includes('/bookings/mine')) {
        await new Promise(done => setTimeout(done, 5000));
      }
      return answer(url, options);
    }) as unknown as typeof fetch;
  };

  it('does not wait more than 2 seconds, then moves on from Home', async () => {
    await openLoggedIn('riding', slowBookings);
    await wait(2000);
    expect(text()).toContain('Grab this seat');
    expect(inCar()).toBe(false);
    await wait(3000);
    expect(inCar()).toBe(true);
  });

  it('ignores a late answer once you have left Home', async () => {
    await openLoggedIn('riding', slowBookings);
    await wait(2000);
    await press('My profile');
    await wait(3000);
    expect(inCar()).toBe(false);
  });
});
