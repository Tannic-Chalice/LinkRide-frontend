import React from 'react';
import {AccessibilityInfo, Animated} from 'react-native';
import renderer, {act} from 'react-test-renderer';

import {pop, useClock} from '../src/ui/motion';

const still = AccessibilityInfo.isReduceMotionEnabled as jest.Mock;
afterEach(() => still.mockResolvedValue(true));

const read = async (reduce: boolean) => {
  still.mockResolvedValue(reduce);
  let clock!: Animated.Value & {__getValue?: () => number};
  const Probe = () => {
    clock = useClock(400, {delay: 100});
    return null;
  };
  let tree!: renderer.ReactTestRenderer;
  await act(async () => {
    tree = renderer.create(<Probe />);
  });
  const value = clock.__getValue!();
  act(() => tree.unmount());
  return value;
};

it('is finished at once when the phone asks for less motion', async () => {
  expect(await read(true)).toBe(1);
});

it('starts from nothing otherwise', async () => {
  expect(await read(false)).toBe(0);
});

it('ends exactly where it should', () => {
  expect(pop(0)).toBe(0);
  expect(pop(1)).toBeCloseTo(1);
});
