import {PermissionsAndroid} from 'react-native';
import messaging from '@react-native-firebase/messaging';
import {afterEach, expect, jest, test} from '@jest/globals';

import {
  closeApp,
  openApp,
  openLoggedIn,
  press,
  reset,
  text,
  type,
} from '../testUtils/app';
import {called} from '../testUtils/backend';

const POPUP = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;

const notificationsOff = () =>
  jest
    .spyOn(PermissionsAndroid, 'check')
    .mockImplementation(async permission => permission !== POPUP);

const popups = () =>
  jest
    .mocked(PermissionsAndroid.request)
    .mock.calls.filter(([permission]) => permission === POPUP).length;

const logIn = async () => {
  await press('I already have one');
  await type('College email', 'chirag@rvce.edu.in');
  await type('Password', 'a-long-password');
  await press('Log in');
};

afterEach(async () => {
  await closeApp();
  jest.restoreAllMocks();
});

test('gives the server this phone when the app opens', async () => {
  await openLoggedIn();

  expect(called('POST', '/devices')[0].body).toEqual({
    fcmToken: 'phone-token',
    platform: 'ANDROID',
  });
});

test('asks about notifications after logging in', async () => {
  await reset();
  notificationsOff();
  await openApp();
  await logIn();
  expect(text()).toContain('buzz');

  await press('Turn on');

  expect(popups()).toBe(1);
  expect(called('POST', '/devices')).toHaveLength(1);
});

test('asks someone already logged in, but only once', async () => {
  await openLoggedIn('riding', () => notificationsOff());
  expect(popups()).toBe(1);

  await closeApp();
  await openApp();

  expect(popups()).toBe(1);
});

test('stops this phone getting pushes after logging out', async () => {
  await openLoggedIn();

  await press('Me');
  await press('Log out');

  expect(messaging().deleteToken).toHaveBeenCalled();
});

test('opens as usual when pushes are not set up', async () => {
  jest
    .mocked(messaging().getToken)
    .mockRejectedValueOnce(new Error('No Firebase App'));

  await openLoggedIn();

  expect(called('POST', '/devices')).toHaveLength(0);
  expect(text()).toContain('To RVCE');
});
