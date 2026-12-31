import React from 'react';
import {Animated} from 'react-native';

import Icon from '../Icon';
import {follow, useClock} from '../motion';
import {ActionProps} from './shared';

// The part of the clock at which the cross lands.
const LAND = 0.45;

// Stamps down, then gives one short shake.
const Cross = ({color}: ActionProps) => {
  const clock = useClock(580, {delay: 260});
  const fall = (t: number) => Math.min(1, t / LAND) ** 2;
  const shake = (t: number) => {
    const after = Math.max(0, (t - LAND) / (1 - LAND));
    return Math.sin(after * Math.PI * 4) * 9 * (1 - after);
  };
  return (
    <Animated.View
      style={{
        opacity: follow(clock, fall),
        transform: [
          {translateX: follow(clock, shake)},
          {scale: follow(clock, t => 2.4 - 1.4 * fall(t))},
        ],
      }}>
      <Icon name="xBig" color={color} />
    </Animated.View>
  );
};

export default Cross;
