import React from 'react';
import {Animated} from 'react-native';

import Icon from '../Icon';
import {follow, pop, useClock} from '../motion';
import {ActionProps} from './shared';

// The envelope flies in from the lower left.
const Mail = ({color}: ActionProps) => {
  const clock = useClock(600, {delay: 280});
  return (
    <Animated.View
      style={{
        opacity: follow(clock, t => Math.min(1, t * 2)),
        transform: [
          {translateX: follow(clock, t => -90 * (1 - pop(t)))},
          {translateY: follow(clock, t => 50 * (1 - pop(t)))},
          {rotate: follow(clock, t => `${-30 * (1 - pop(t))}deg`)},
        ],
      }}>
      <Icon name="mailBig" color={color} />
    </Animated.View>
  );
};

export default Mail;
