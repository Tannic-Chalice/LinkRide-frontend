import {afterEach, expect, it, jest} from '@jest/globals';

import {
  closeApp,
  openLoggedIn,
  press,
  text,
  type,
  wait,
} from '../testUtils/app';
import {called, car, failures} from '../testUtils/backend';

afterEach(closeApp);

const fillIn = async () => {
  await openLoggedIn('driving');
  await press('Offer a ride');
  await press('Start from');
  await press('Nagarbhavi Circle');
};

it('publishes a ride to the campus', async () => {
  await fillIn();
  expect(text()).toContain('Each rider pays about');
  await press('Fewer seats');
  await press('Monday');
  await press('Friday');
  await press('More options');
  await press('Quiet ride');
  await press('Done');
  await press('Publish ride');
  const {body} = called('POST', '/rides')[0];
  expect(body).toMatchObject({
    pickup: {name: 'Nagarbhavi Circle'},
    destination: {name: 'RVCE campus'},
    offeredSeats: 2,
    waypoints: [],
    repeatSchedule: {frequency: 'WEEKLY', daysOfWeek: ['MONDAY', 'FRIDAY']},
    preferences: {quietRide: true, ac: true, trunkSpace: false},
  });
  expect(new Date(body.departureTime).getTime()).toBeGreaterThan(Date.now());
  expect(text()).toContain('It’s live.');
});

it('needs a place to start from', async () => {
  await openLoggedIn('driving');
  await press('Offer a ride');
  await press('Publish ride');
  expect(text()).toContain('Where do you start from?');
  expect(called('POST', '/rides')).toHaveLength(0);
});

it('offers no more seats than the car has', async () => {
  await fillIn();
  await press('More seats');
  expect(text()).toContain('Your car has 3 for riders.');
});

it('explains that one end has to be the campus', async () => {
  await fillIn();
  failures['POST /rides'] = [400, 'Off campus', 'RIDE_OFF_CAMPUS'];
  await press('Publish ride');
  expect(text()).toContain('Campus\nrides only');
  await press('Change the route');
});

it('adds a car first when there is none', async () => {
  await openLoggedIn('riding', backend => {
    backend.vehicles = [];
  });
  await press('Drive');
  await press('Offer a ride');
  await press('Send for approval');
  expect(text()).toContain('Fill in every field.');
  await type('Number plate', 'ka 05 mn 8821');
  await press('Make and model');
  await press('Maruti Suzuki Swift');
  await type('Colour', 'Red');
  await press('Send for approval');
  expect(called('POST', '/vehicles')[0].body).toEqual({
    numberPlate: 'KA05MN8821',
    carMake: 'Maruti Suzuki',
    carModel: 'Swift',
    colour: 'Red',
    noOfSeats: 3,
    hasAc: true,
  });
  expect(text()).toContain('Being\nchecked');
});

it('says when the number plate is taken', async () => {
  await openLoggedIn('riding', backend => {
    backend.vehicles = [];
  });
  failures['POST /vehicles'] = [409, 'Duplicate'];
  await press('Drive');
  await press('Offer a ride');
  await type('Number plate', 'KA05MN8821');
  await press('Make and model');
  await type('Search cars', 'Hyundai Ioniq');
  await press('Use “Hyundai Ioniq”');
  await type('Colour', 'Red');
  await press('Send for approval');
  expect(text()).toContain('That number plate is already registered.');
});

it('shows why a car was turned down and sends it again', async () => {
  await openLoggedIn('riding', backend => {
    backend.vehicles = [car('REJECTED')];
  });
  await press('Drive');
  await press('Offer a ride');
  expect(text()).toContain('The number plate looks wrong.');
  await press('Fix and send again');
  await type('Number plate', 'KA 04 BS 1235');
  await press('Send for approval');
  expect(called('PUT', '/vehicles/car-1')[0].body.numberPlate).toBe(
    'KA04BS1235',
  );
});

it('opens the driving side from the + button', async () => {
  await openLoggedIn('riding');
  await press('Drive');
  expect(text()).toContain('Your next drive');
  expect(text()).not.toContain('Each rider pays about');
});

it('shows the approved car from My car', async () => {
  await openLoggedIn('riding');
  await press('Me');
  await press('My car');
  expect(text()).toContain('Seats for riders');
});

it('checks a searched place on the map before using it', async () => {
  jest.useFakeTimers();
  await openLoggedIn('riding');
  await press('Search');
  await press('From');
  await type('From', 'Nagarbhavi');
  await wait(700);
  await press('Nagarbhavi Circle');
  expect(text()).toContain('Move the map to set the pin');
  await press('Use this spot');
  expect(text()).not.toContain('Move the map to set the pin');
  jest.useRealTimers();
});
