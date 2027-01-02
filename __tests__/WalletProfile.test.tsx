import AsyncStorage from '@react-native-async-storage/async-storage';
import {afterEach, expect, it, jest} from '@jest/globals';

import {
  closeApp,
  openLoggedIn,
  press,
  text,
  type,
  wait,
} from '../testUtils/app';
import {called, state} from '../testUtils/backend';

afterEach(async () => {
  await closeApp();
  jest.useRealTimers();
});

it('says that the wallet is coming soon, without a made-up balance', async () => {
  await openLoggedIn();
  await press('Wallet');
  expect(text()).toContain('The wallet is coming soon.');
  expect(text()).toContain('Soon');
});

it('shows the profile and saves changes to it', async () => {
  await openLoggedIn();
  await press('Me');
  expect(text()).toContain('4.8 rating');
  expect(text()).toContain('₹1,240');
  await press('My details');
  await type('Name', 'Chirag Hegde');
  await press('Gender');
  await press('Male');
  await press('Save');
  expect(called('PATCH', '/users/me')[0].body).toEqual({
    fullName: 'Chirag Hegde',
    phoneNumber: '+919876543210',
    gender: 'Male',
    upiId: '',
  });
});

it('adds a saved place and deletes one', async () => {
  jest.useFakeTimers();
  await openLoggedIn();
  await press('Me');
  await press('Saved places');
  await press('Add a place');
  await type('Name', 'Gym');
  await press('Save place');
  expect(text()).toContain('Pick an address from the list, or drop the pin.');
  await type('Address', 'Nagarbhavi');
  await wait(2000);
  await press('Nagarbhavi Circle');
  await press('Use this spot');
  await press('Save place');
  expect(called('POST', '/favorites')[0].body).toMatchObject({
    label: 'Gym',
    type: 'CUSTOM',
    icon: 'GYM',
  });

  await press('Edit Home');
  await press('Delete this place');
  await press('Delete');
  expect(state.favorites.map(({label}) => label)).toEqual(['Gym']);
});

it('stops at six saved places', async () => {
  await openLoggedIn('riding', backend => {
    const [home] = backend.favorites;
    backend.favorites = [1, 2, 3, 4, 5, 6].map(id => ({
      ...home,
      favoriteId: `f-${id}`,
      label: `Place ${id}`,
    }));
  });
  await press('Me');
  await press('Saved places');
  await press('Add a place');
  expect(text()).toContain('6 is the\nlimit');
});

it('reads the updates', async () => {
  await openLoggedIn();
  await press('Updates');
  expect(text()).toContain('Priya said yes');
  await press('Mark all read');
  expect(called('POST', '/notifications/read-all')).toHaveLength(1);
});

it('sends a message to the college admin', async () => {
  await openLoggedIn();
  await press('Me');
  await press('Help and reports');
  await type('Your message', 'I lost my umbrella in a car.');
  await press('Send message');
  expect(called('POST', '/reports')[0].body).toMatchObject({
    reason: 'ACCOUNT_HELP',
    details: 'I lost my umbrella in a car.',
  });
});

it('logs out', async () => {
  await openLoggedIn();
  await AsyncStorage.setItem('recentPlaces', '[]');
  await press('Me');
  await press('Log out');
  expect(text()).not.toContain('Saved places');
  expect(await AsyncStorage.getItem('accessToken')).toBeNull();
  expect(await AsyncStorage.getItem('recentPlaces')).toBeNull();
});
