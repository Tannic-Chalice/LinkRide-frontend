import React from 'react';
import {AccessibilityInfo, Animated} from 'react-native';
import renderer, {act} from 'react-test-renderer';
import {afterEach, expect, it, jest} from '@jest/globals';

import Message from '../src/ui/Message';
import RollingTitle, {rolled} from '../src/ui/RollingTitle';
import {pop, useClock} from '../src/ui/motion';
import {colors} from '../src/ui/theme';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({}),
  useFocusEffect: () => {},
}));

const still = AccessibilityInfo.isReduceMotionEnabled as jest.Mock<
  () => Promise<boolean>
>;
afterEach(() => {
  still.mockResolvedValue(true);
});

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

it('lets the button be pressed while the screen is still arriving', async () => {
  still.mockResolvedValue(false);
  jest.useFakeTimers();
  const onPress = jest.fn();
  let tree!: renderer.ReactTestRenderer;
  await act(async () => {
    tree = renderer.create(
      <Message
        color={colors.lime}
        icon="checkBig"
        title="Sent."
        body="We have it."
        primary={{label: 'Back to home', onPress}}
      />,
    );
  });
  const button = tree.root.find(
    node =>
      node.props.accessibilityLabel === 'Back to home' && node.props.onPress,
  );
  act(() => button.props.onPress());
  expect(onPress).toHaveBeenCalled();
  act(() => tree.unmount());
  jest.useRealTimers();
});

it('rolls digits and lands on the value', () => {
  expect(rolled('8:10', 0)).not.toBe('8:10');
  expect(rolled('₹500', 100)).toBe('₹500');
  expect(rolled('4 min', 0)).toMatch(/^\d min$/);
});

it('ends on the newest number if it changes while rolling', async () => {
  still.mockResolvedValue(false);
  jest.useFakeTimers();
  let tree!: renderer.ReactTestRenderer;
  await act(async () => {
    tree = renderer.create(<RollingTitle value="₹120" />);
  });
  await act(async () => {
    tree.update(<RollingTitle value="₹240" />);
  });
  act(() => {
    jest.advanceTimersByTime(2000);
  });
  const shown = tree.root.find(node => (node.type as unknown) === 'Text');
  expect(shown.props.children).toBe('₹240');
  act(() => tree.unmount());
  jest.useRealTimers();
});
