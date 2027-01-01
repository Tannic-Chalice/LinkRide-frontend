import {Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';

import {
  closeApp,
  openLoggedIn,
  press,
  pressAlert,
  reset,
  text,
} from '../testUtils/app';
import {called, failures} from '../testUtils/backend';

beforeEach(reset);
afterEach(closeApp);

const openMe = async () => {
  await openLoggedIn();
  await press('Me');
};

it('opens notification settings from Me', async () => {
  await openMe();
  await press('Notification settings');
  expect(called('GET', '/notifications/preferences')).toHaveLength(1);
});

it('opens the terms from Me and comes back', async () => {
  await openMe();
  await press('Terms and privacy');
  expect(text()).toContain('LinkRide does not provide transport.');
  await press('Back');
  expect(text()).not.toContain('LinkRide does not provide transport.');
});

// Opening the app resets the fake backend, so failures are set after it.
const confirmLogOutEverywhere = async (status?: number) => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await openMe();
  if (status !== undefined) {
    failures['POST /account/logout-all'] = [status, ''];
  }
  await press('Log out of all devices');
  expect(called('POST', '/account/logout-all')).toHaveLength(0);
  await pressAlert(alert, 'Log out');
};

it('logs out everywhere, this phone included, after asking', async () => {
  await confirmLogOutEverywhere();
  expect(called('POST', '/account/logout-all')).toHaveLength(1);
  expect(await AsyncStorage.getItem('accessToken')).toBeNull();
  expect(text()).toContain('I already have one');
});

it('stays logged in when the server cannot be reached', async () => {
  await confirmLogOutEverywhere(0);
  expect(text()).toContain('Could not reach the server.');
  expect(await AsyncStorage.getItem('accessToken')).toBe('test-token');
});
