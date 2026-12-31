import React, {ReactNode} from 'react';
import {Animated, StyleProp, ViewStyle} from 'react-native';

import {easeOut, follow, pop, useClock} from './motion';

type Props = {
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

// Grows from nothing with a small overshoot.
export const Pop = ({delay, style, children}: Props) => {
  const clock = useClock(420, {delay});
  return (
    <Animated.View style={[style, {transform: [{scale: follow(clock, pop)}]}]}>
      {children}
    </Animated.View>
  );
};

// Fades in while moving up into place.
export const Rise = ({delay, style, children}: Props) => {
  const clock = useClock(420, {delay});
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: follow(clock, easeOut),
          transform: [
            {translateY: follow(clock, t => 24 * (1 - easeOut(t)))},
          ],
        },
      ]}>
      {children}
    </Animated.View>
  );
};
