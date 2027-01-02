import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';

import {
  closeApp,
  find,
  openLoggedIn,
  press,
  text,
  wait,
} from '../testUtils/app';

// A Monday at ten in the morning.
beforeEach(() => {
  jest.useFakeTimers({now: new Date(2027, 0, 4, 10, 0)});
});

afterEach(async () => {
  await closeApp();
  jest.useRealTimers();
});

const open = async () => {
  await openLoggedIn();
  await press('Search');
  await press('Home');
  await wait(1000);
};

const picked = () =>
  find('Time', 'accessibilityValue').props.accessibilityValue.text;

it('names today and tomorrow', async () => {
  await open();
  expect(text()).toContain('Today');
  expect(text()).toContain('Tmrw');
  expect(text()).toContain('Wed');
});

it('moves a quarter of an hour with a tap', async () => {
  await open();
  expect(picked()).toBe('10:30 morning');
  await press('15 minutes later');
  expect(picked()).toBe('10:45 morning');
  await press('15 minutes earlier');
  await press('15 minutes earlier');
  expect(picked()).toBe('10:15 morning');
});

it('switches between morning and evening', async () => {
  await open();
  await press('PM');
  expect(picked()).toBe('10:30 night');
  await press('AM');
  expect(picked()).toBe('10:30 morning');
});

it('jumps to a usual time', async () => {
  await open();
  await press('5 pm');
  expect(picked()).toBe('5:00 evening');
});

it('only offers usual times that are still ahead', async () => {
  jest.setSystemTime(new Date(2027, 0, 4, 19, 0));
  await open();
  expect(text()).toContain('8 pm');
  expect(text()).toContain('9 pm');
  expect(text()).not.toContain('8 am');
  expect(text()).not.toContain('5 pm');
  await press(new Date(2027, 0, 5).toDateString());
  await press('8 am');
  expect(picked()).toBe('8:00 morning');
});

it('does not switch to a morning that has gone', async () => {
  await open();
  await press('PM');
  jest.setSystemTime(new Date(2027, 0, 4, 11, 0));
  await press('15 minutes later');
  expect(find('AM', 'accessibilityState').props.accessibilityState).toEqual({
    selected: false,
    disabled: true,
  });
});
