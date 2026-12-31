import {useEffect, useState} from 'react';
import {AccessibilityInfo, Animated, Easing} from 'react-native';

// Whether the phone asks apps to keep still.
export const isStill = (): Promise<boolean> =>
  Promise.resolve(AccessibilityInfo.isReduceMotionEnabled()).then(
    Boolean,
    () => false,
  );

type Options = {delay?: number; loop?: boolean; native?: boolean};

// A clock that runs from 0 to 1 when something appears. With reduce motion it
// is at 1 at once, so every picture drawn from it must be finished at 1.
export const useClock = (
  ms: number,
  {delay = 0, loop = false, native = true}: Options = {},
) => {
  const [clock] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    let gone = false;
    isStill().then(still => {
      if (gone) {
        return;
      }
      if (still) {
        clock.setValue(1);
        return;
      }
      const run = Animated.sequence([
        Animated.delay(delay),
        Animated.timing(clock, {
          toValue: 1,
          duration: ms,
          easing: Easing.linear,
          useNativeDriver: native,
        }),
      ]);
      animation = loop ? Animated.loop(run) : run;
      animation.start();
    });
    return () => {
      gone = true;
      animation?.stop();
    };
  }, [clock, ms, delay, loop, native]);
  return clock;
};

const STEPS = 40;
const TIMES = Array.from({length: STEPS + 1}, (_, i) => i / STEPS);

// A value that follows the clock along any curve.
export const follow = <T extends number | string>(
  clock: Animated.Value,
  value: (t: number) => T,
) =>
  clock.interpolate({
    inputRange: TIMES,
    outputRange: TIMES.map(value) as number[] | string[],
  });

// Overshoots a little and settles, like the dots of the opening animation.
export const pop = (t: number) =>
  t === 0 ? 0 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);

export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
