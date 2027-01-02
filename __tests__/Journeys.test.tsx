import {afterEach, expect, it} from '@jest/globals';

import {closeApp, openLoggedIn, press, text} from '../testUtils/app';
import {called, failures, state} from '../testUtils/backend';

afterEach(closeApp);

const at = (hours: number, minutes: number) => {
  const time = new Date(Date.now() + 86400000);
  time.setHours(hours, minutes, 0, 0);
  return time.toISOString();
};

const meetPoint = {latitude: 12.955, longitude: 77.505};

const metro = {
  leaveAt: at(7, 30),
  arriveAt: at(8, 13),
  minutes: 43,
  estimated: false,
  legs: [
    {mode: 'WALK', line: null, from: null, to: 'Majestic', minutes: 9},
    {
      mode: 'METRO',
      line: 'Purple line',
      from: 'Majestic',
      to: 'Pattanagere',
      departs: at(7, 43),
      minutes: 22,
    },
    {mode: 'WALK', line: null, from: 'Pattanagere', to: null, minutes: 9},
  ],
};

const bus = {
  ...metro,
  leaveAt: at(7, 20),
  estimated: true,
  legs: [{mode: 'BUS', line: '226-N', from: 'KBS', to: 'Cross', minutes: 30}],
};

const far = (meetBy: 'AUTO' | 'WALK') => (backend: typeof state) => {
  Object.assign(backend.matches[0], {
    pickup: meetPoint,
    meetPoint,
    meetBy,
    meetMinutes: 22,
    reachTime: at(8, 55),
  });
  backend.journeys = [metro, bus];
};

const openRide = async () => {
  await press('Search');
  await press('Home');
  await press('Show rides');
  await press('Grab this seat');
};

it('shows the bus and metro ways to the meeting point', async () => {
  await openLoggedIn('riding', far('AUTO'));
  await openRide();

  expect(text()).toContain('By bus or metro');
  expect(text()).toContain('Leave 7:30, there 8:13');
  expect(text()).toContain('Walk 9 min to Majestic');
  expect(text()).toContain('7:43 Purple line to Pattanagere');
  expect(text()).toContain('Walk 9 min to the meeting point');
  const {body} = called('POST', '/transit/journeys')[0];
  expect(body.to).toEqual(meetPoint);
  expect(body.arriveBy).toBe(state.matches[0].pickupTime);
  expect(body.leaveAt).toBeUndefined();
});

it('opens another way, and says when its times are guesses', async () => {
  await openLoggedIn('riding', far('AUTO'));
  await openRide();
  await press('226-N, leave about 7:20');

  expect(text()).toContain('226-N to Cross');
  expect(text()).toContain('Times are estimates');
});

it('does not bother when the meeting point is a walk away', async () => {
  await openLoggedIn('riding', far('WALK'));
  await openRide();

  expect(text()).not.toContain('By bus or metro');
  expect(called('POST', '/transit/journeys')).toHaveLength(0);
});

it('leaves the ride as it was when journeys cannot be loaded', async () => {
  await openLoggedIn('riding', far('AUTO'));
  failures['POST /transit/journeys'] = [503, 'Down'];
  await openRide();

  expect(text()).toContain('Meet at');
  expect(text()).not.toContain('By bus or metro');
});
