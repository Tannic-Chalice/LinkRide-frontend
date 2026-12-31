import React from 'react';
import {Animated} from 'react-native';

import Icon from '../Icon';
import {follow, useClock} from '../motion';
import {ActionProps} from './shared';

// How high the pin is: it falls, then bounces twice, each time lower.
const height = (t: number) => {
  if (t < 0.5) {
    return 110 * (1 - (t / 0.5) ** 2);
  }
  const [from, to, high] = t < 0.85 ? [0.5, 0.85, 18] : [0.85, 1, 5];
  return high * Math.sin(((t - from) / (to - from)) * Math.PI);
};

const Pin = ({color}: ActionProps) => {
  const clock = useClock(750, {delay: 250});
  return (
    <Animated.View
      style={{
        opacity: follow(clock, t => Math.min(1, t * 4)),
        transform: [{translateY: follow(clock, t => -height(t))}],
      }}>
      <Icon name="pinBig" color={color} />
    </Animated.View>
  );
};

export default Pin;
