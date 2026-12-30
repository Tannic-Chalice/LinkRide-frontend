import {Alert} from 'react-native';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';
import {act} from 'react-test-renderer';

import {closeApp, find, press, signIn, text, type} from '../testUtils/app';

const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

beforeEach(async () => {
  alert.mockClear();
  await signIn();
});
afterEach(closeApp);

it('deposits into the test wallet and lists it', async () => {
  await press('Wallet');
  expect(text()).toContain('Rs 400');
  await press('Rs 300');
  await press('Deposit');
  expect(alert).toHaveBeenLastCalledWith(
    'Enter your UPI ID',
    expect.any(String),
  );

  await type('UPI ID', 'student@okaxis');
  await press('Deposit');
  expect(text()).toContain('Payment Details');
  await press('DEPOSIT');
  await press('View Receipt');
  expect(text()).toContain('student@okaxis');
  await press('Done');
  expect(text()).toContain('Rs 700');
  await press('Transactions');
  expect(text()).toContain('+ Rs 300');
});

it('pays a scanned code, but not more than the wallet holds', async () => {
  await press('Wallet');
  await press('Scan QR code');
  await press('Torch');
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 1400));
  });
  await press('Proceed');
  expect(alert).toHaveBeenLastCalledWith('Enter an amount', expect.any(String));

  for (const digit of ['9', '9', '9']) {
    await press(digit);
  }
  await press('Proceed');
  await press('Continue');
  expect(alert).toHaveBeenLastCalledWith(
    'Not enough money',
    expect.any(String),
  );

  await press('Delete');
  await press('Continue');
  for (const digit of ['1', '2', '3', '4']) {
    await press(digit);
  }
  await press('Pay');
  await press('Back to Wallet');
  // 700 after the first test, less the 99 paid here.
  expect(text()).toContain('Rs 601');
});

it('opens Status from Profile and keeps exactly one status on', async () => {
  await press('Profile');
  expect(text()).toContain('Test Student');
  await press('Status');
  const checked = (label: string) =>
    find(label, 'accessibilityState').props.accessibilityState.checked;
  expect(checked('Idle')).toBe(true);
  await press('Driving');
  expect([checked('Idle'), checked('Sleeping'), checked('Driving')]).toEqual([
    false,
    false,
    true,
  ]);
});

it('opens About, and marks unfinished items as coming soon', async () => {
  await press('Profile');
  await press('Account');
  expect(alert).toHaveBeenLastCalledWith('Account', expect.any(String));
  await press('About');
  expect(text()).toContain('nucleus of our transportation network');
});

it('adds, edits and deletes an address', async () => {
  await press('Profile');
  await press('Addresses Book');
  await press('Add Addresses');
  await press('Enter Complete Address');
  await press('Save and Submit');
  expect(alert).toHaveBeenLastCalledWith(
    'Complete the address',
    expect.any(String),
  );
  await press('Other');
  await type('Flat / House no / Floor / Building*', '12 Lake View');
  await type('Area / Sector / Locality*', 'Mysuru');
  await press('Save and Submit');
  expect(text()).toContain('12 Lake View, Mysuru');

  await press('Edit or delete Other');
  await press('Edit');
  await type('Area / Sector / Locality*', 'Hubli');
  await press('Save and Submit');
  expect(text()).toContain('12 Lake View, Hubli');

  await press('Edit or delete Other');
  await press('Delete');
  const buttons = alert.mock.calls[alert.mock.calls.length - 1][2];
  await act(async () => buttons?.[1].onPress?.());
  expect(text()).not.toContain('12 Lake View');
});
