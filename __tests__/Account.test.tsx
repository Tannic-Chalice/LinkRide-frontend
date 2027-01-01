import {Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';
import {act} from 'react-test-renderer';

import {
  closeApp,
  find,
  openLoggedIn,
  press,
  pressAlert,
  reset,
  text,
  type,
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

const openDelete = async () => {
  await openMe();
  await press('Delete account');
};

// Opening the app resets the fake backend, so failures are set after it.
const deleteWith = async (password: string, failure?: [number, string]) => {
  await openDelete();
  if (failure) {
    failures['DELETE /account'] = failure;
  }
  await type('Password', password);
  await press('Delete my account');
};

const token = () => AsyncStorage.getItem('accessToken');

it('deletes the account and forgets the login', async () => {
  await deleteWith(' password1 ');
  expect(called('DELETE', '/account')[0].body).toEqual({
    password: ' password1 ',
  });
  expect(await token()).toBeNull();
  expect(text()).toContain('I already have one');
});

it('asks for the password before calling the server', async () => {
  await openDelete();
  await press('Delete my account');
  expect(text()).toContain('Enter your password.');
  expect(called('DELETE', '/account')).toHaveLength(0);
});

it.each([
  [400, 'That password is not right'],
  [409, 'Finish your current ride before deleting your account'],
  [
    409,
    'Make someone else an owner of your college before deleting your account',
  ],
  [503, 'Account removal is not set up on this server'],
])('shows why the server refused (%i %s)', async (status, message) => {
  await deleteWith('password1', [status, message]);
  expect(text()).toContain(message);
  expect(await token()).toBe('test-token');
});

it('keeps the login if the server cannot be reached to delete', async () => {
  await deleteWith('password1', [0, '']);
  expect(text()).toContain('Could not reach the server.');
  expect(await token()).toBe('test-token');
});

it('goes to Log in if the account is already gone', async () => {
  await deleteWith('password1', [401, 'Invalid or expired token']);
  expect(await token()).toBeNull();
  expect(text()).toContain('Forgot password?');
});

it('sends one request for two quick taps', async () => {
  await openDelete();
  await type('Password', ' password1 ');
  await act(async () => {
    const {onPress} = find('Delete my account', 'onPress').props;
    onPress();
    onPress();
  });
  expect(called('DELETE', '/account')).toHaveLength(1);
});

// The server did the work but the reply was lost: the retry and the refresh
// are both refused.
const sessionGone = async () => {
  await AsyncStorage.setItem('recentPlaces', '[{"address":"my home"}]');
  failures['POST /auth/refresh'] = [401, 'Log in again'];
};

it('clears the phone if the account turns out to be deleted', async () => {
  await openDelete();
  await sessionGone();
  failures['DELETE /account'] = [401, 'Invalid or expired token'];
  await type('Password', 'password1');
  await press('Delete my account');
  expect(await AsyncStorage.getItem('recentPlaces')).toBeNull();
  expect(text()).toContain('Forgot password?');
});

it('clears the phone if it turns out to be logged out everywhere', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await openMe();
  await press('Log out of all devices');
  await sessionGone();
  failures['POST /account/logout-all'] = [401, 'Invalid or expired token'];
  await pressAlert(alert, 'Log out');
  expect(await AsyncStorage.getItem('recentPlaces')).toBeNull();
  expect(text()).toContain('Forgot password?');
});
