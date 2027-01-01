import AsyncStorage from '@react-native-async-storage/async-storage';
import {afterEach, beforeEach, expect, it} from '@jest/globals';

import {
  allowLocation,
  closeApp,
  openApp,
  openLoggedIn,
  press,
  reset,
  text,
  type,
} from '../testUtils/app';
import {called, failures, state} from '../testUtils/backend';

beforeEach(reset);
afterEach(closeApp);

const logIn = async (password = 'password1') => {
  await openApp();
  await press('I already have one');
  await type('College email', ' chirag@rvce.edu.in ');
  await type('Password', password);
  await press('Log in');
};

it('logs in, opens Home and remembers the login', async () => {
  await logIn();
  expect(called('POST', '/auth/login')[0].body).toEqual({
    email: 'chirag@rvce.edu.in',
    password: 'password1',
  });
  expect(text()).toContain('Grab this seat');
  expect(await AsyncStorage.getItem('accessToken')).toBe('test-token');
});

it('asks for the location when it is not allowed yet', async () => {
  allowLocation(false);
  await logIn();
  expect(text()).toContain('Where are\nyou?');
  await press('Not now');
  expect(text()).toContain('buzz');
  await press('Not now');
  expect(text()).toContain('To RVCE');
});

it('says when the password is wrong', async () => {
  failures['POST /auth/login'] = [401, 'Wrong email or password. Try again.'];
  await logIn('nope');
  expect(text()).toContain('Wrong email or password. Try again.');
  expect(text()).not.toContain('Grab this seat');
});

it('signs up only with a college address, then asks to confirm it', async () => {
  await openApp();
  await press('I already have one');
  await press('New here?  Make an account');
  await type('Name', 'Chirag H');
  await type('Phone', '+91 98765 43210');
  await type('College email', 'chirag@gmail.com');
  await type('Password', 'password1');
  await press('Create account');
  expect(text()).toContain('Use your college email address.');
  expect(called('POST', '/auth/signup')).toHaveLength(0);

  await type('College email', 'chirag@rvce.edu.in');
  await press('Create account');
  expect(text()).toContain('Accept the terms to create your account.');
  expect(called('POST', '/auth/signup')).toHaveLength(0);

  await press('Read the terms');
  expect(text()).toContain('LinkRide does not provide transport.');
  await press('Back');
  await press('I accept the terms and privacy notice');
  await press('Create account');
  expect(called('POST', '/auth/signup')[0].body).toMatchObject({
    name: 'Chirag H',
    phone: '+919876543210',
    email: 'chirag@rvce.edu.in',
    acceptedTermsVersion: '1',
  });
  expect(text()).toContain('Check your\nemail');
});

it('emails a link for a forgotten password', async () => {
  await openApp();
  await press('I already have one');
  await press('Forgot password?');
  await type('College email', 'chirag@rvce.edu.in');
  await press('Send the link');
  expect(called('POST', '/auth/forgot-password')[0].body).toEqual({
    email: 'chirag@rvce.edu.in',
  });
  expect(text()).toContain('Back to log in');
});

it('opens a paused account on its own screen', async () => {
  await openLoggedIn('riding', backend => {
    backend.profile.paused = true;
  });
  expect(text()).toContain('Account\npaused');
});

it('goes back to the log in screen when the session is over', async () => {
  await openLoggedIn();
  failures['GET /users/me'] = [401, 'Expired'];
  failures['POST /auth/refresh'] = [401, 'Expired'];
  await press('Me');
  expect(text()).toContain('Back\nfor\nmore?');
  expect(await AsyncStorage.getItem('accessToken')).toBeNull();
});

it('renews an old login without bothering anyone', async () => {
  await AsyncStorage.multiSet([
    ['accessToken', 'old-token'],
    ['refreshToken', 'test-refresh'],
  ]);
  await openApp();
  expect(called('POST', '/auth/refresh')).toHaveLength(1);
  expect(text()).toContain('Grab this seat');
});

it('keeps the login while the login service is busy', async () => {
  await AsyncStorage.multiSet([
    ['accessToken', 'old-token'],
    ['refreshToken', 'test-refresh'],
  ]);
  failures['POST /auth/refresh'] = [502, 'The login service is busy'];
  await openApp();
  expect(text()).toContain('That broke');
  expect(await AsyncStorage.getItem('refreshToken')).toBe('test-refresh');
});

it('says when there is no connection, and tries again', async () => {
  failures['POST /rides/search'] = [0, ''];
  await AsyncStorage.setItem('accessToken', 'test-token');
  await openApp();
  expect(text()).toContain('You’re\noffline');
  delete failures['POST /rides/search'];
  await press('Try again');
  expect(text()).toContain(state.matches[0].driverName);
});
