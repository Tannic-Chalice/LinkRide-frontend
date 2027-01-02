import {afterEach, expect, it} from '@jest/globals';

import {closeApp, openLoggedIn, press, text} from '../testUtils/app';
import {booking, called, failures, state} from '../testUtils/backend';

afterEach(closeApp);

const at = (hours: number, minutes: number) => {
  const time = new Date(Date.now() + 86400000);
  time.setHours(hours, minutes, 0, 0);
  return time.toISOString();
};

const meetPoint = {latitude: 12.955, longitude: 77.505};

const meet = (backend: typeof state) =>
  Object.assign(backend.matches[0], {
    pickup: meetPoint,
    meetPoint,
    meetBy: 'AUTO',
    meetMinutes: 12,
    driverExtraMinutes: 3,
    reachTime: at(8, 55),
    further: false,
  });

const search = async () => {
  await press('Search');
  await press('Home');
  await press('Show rides');
};

it('says how to get there and when you arrive', async () => {
  await openLoggedIn('riding', meet);
  await search();
  expect(text()).toContain('Auto 12 min');
  expect(text()).toContain('Reach 8:55');
});

it('still shows a ride from a server without meeting points', async () => {
  await openLoggedIn('riding');
  await search();
  expect(text()).toContain('3 min walk');
  expect(text()).not.toContain('Reach');
});

it('names the meeting point and asks for a seat there', async () => {
  await openLoggedIn('riding', meet);
  await press('Grab this seat');
  expect(text()).toContain('Meet at Nagarbhavi Circle');
  expect(text()).toContain('Auto about 12 min');
  await press('Ask Priya for a seat');
  const {body} = called('POST', '/rides/ride-1/bookings')[0];
  expect(body.pickup).toEqual(meetPoint);
  expect(body.pickupLabel).toBe('Nagarbhavi Circle');
});

it('tells the server it can show meeting points', async () => {
  await openLoggedIn('riding', meet);
  await search();
  expect(called('POST', '/rides/search')[0].body.meetingPoints).toBe(true);
});

it('says auto for a later ride on the home screen', async () => {
  await openLoggedIn('riding', backend => {
    meet(backend);
    backend.matches.push({...backend.matches[0], rideId: 'ride-2'});
  });
  expect(text()).not.toContain('min walk');
});

it('does not call the meeting point by where you searched from', async () => {
  await openLoggedIn('riding', meet);
  failures['GET /geocode?lat=12.955&lng=77.505'] = [503, 'Down'];
  await press('Grab this seat');
  await press('Ask Priya for a seat');
  const {body} = called('POST', '/rides/ride-1/bookings')[0];
  expect(body.pickupLabel).toBe('Pinned place');
});

it('tells the driver what a request costs them', async () => {
  await openLoggedIn('driving', backend => {
    backend.received = [
      Object.assign(booking('b-1', 'Aditya Rao', 'PENDING'), {
        addedMinutes: 3,
        driverArrivalTime: at(9, 5),
      }),
    ];
  });
  await press('See requests');
  expect(text()).toContain('+3 min, you reach at 9:05');
});

it('offers a ride with a ten minute detour unless changed', async () => {
  await openLoggedIn('driving');
  await press('Offer a ride');
  await press('Start from');
  await press('Nagarbhavi Circle');
  await press('Publish ride');
  expect(called('POST', '/rides')[0].body.maxDetourMinutes).toBe(10);
});

it('lets the driver stay on their own road', async () => {
  await openLoggedIn('driving');
  await press('Offer a ride');
  await press('Start from');
  await press('Nagarbhavi Circle');
  await press('More options');
  expect(text()).toContain('How far out of your way?');
  await press('None');
  await press('Done');
  await press('Publish ride');
  expect(called('POST', '/rides')[0].body.maxDetourMinutes).toBe(0);
});
