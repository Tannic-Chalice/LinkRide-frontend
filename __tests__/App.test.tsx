import {Alert} from 'react-native';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';

import {
  closeApp,
  find,
  openApp,
  press,
  signIn,
  text,
  type,
} from '../testUtils/app';

const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

beforeEach(() => {
  alert.mockClear();
});
afterEach(closeApp);

it('signs in with a phone number and opens Home', async () => {
  await signIn();
  expect(alert).not.toHaveBeenCalled();
  expect(text()).toContain('Test Student');
  expect(text()).toContain('New Trip');
});

it('shows sign-in in the chosen language', async () => {
  await openApp();
  await press('Continue');
  await press('Hindi');
  await press('Continue');
  expect(text()).toContain('स्वागत');
});

it('rejects a bad phone number and an unfinished code', async () => {
  await openApp();
  await press('Continue');
  await press('Continue');
  await type('Phone number', '12345');
  expect(find('Phone number', 'value').props.value).toBe('12345');
  await press('Sign In');
  expect(alert).toHaveBeenLastCalledWith(
    'Check your phone number',
    expect.any(String),
  );

  await type('Phone number', '9876543210');
  await press('Sign In');
  await press('Next');
  await type('OTP code', '12');
  await press('NEXT');
  expect(alert).toHaveBeenLastCalledWith('Enter the code', expect.any(String));
});
