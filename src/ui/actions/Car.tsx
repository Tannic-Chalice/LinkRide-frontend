import React from 'react';
import {Animated} from 'react-native';

import Icon from '../Icon';
import {easeOut, follow, useClock} from '../motion';
import {ActionProps} from './shared';

// Rolls in from the left and dips as it brakes.
const Car = ({color}: ActionProps) => {
  const clock = useClock(700, {delay: 250});
  const arrive = (t: number) => easeOut(Math.min(1, t / 0.7));
  const brake = (t: number) =>
    t < 0.6 ? 0 : Math.sin(((t - 0.6) / 0.4) * Math.PI * 2) * 5 * (1 - t) * 2.5;
  return (
    <Animated.View
      style={{
        opacity: follow(clock, t => Math.min(1, t * 3)),
        transform: [
          {translateX: follow(clock, t => -150 * (1 - arrive(t)))},
          {rotate: follow(clock, t => `${brake(t)}deg`)},
        ],
      }}>
      <Icon name="ridesBig" color={color} />
    </Animated.View>
  );
};

export default Car;
