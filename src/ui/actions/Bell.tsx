import React from 'react';
import {Animated} from 'react-native';

import Icon from '../Icon';
import {follow, useClock} from '../motion';
import {ActionProps} from './shared';

// How far the hook at the top is from the middle of the icon.
const HOOK = 22;

// Swings from the top and settles.
const Bell = ({color}: ActionProps) => {
  const clock = useClock(750, {delay: 400});
  return (
    <Animated.View
      style={{
        transform: [
          {translateY: -HOOK},
          {
            rotate: follow(
              clock,
              t => `${Math.sin(t * Math.PI * 5) * 26 * (1 - t)}deg`,
            ),
          },
          {translateY: HOOK},
        ],
      }}>
      <Icon name="bellBig" color={color} />
    </Animated.View>
  );
};

export default Bell;
