import React from 'react';
import {Animated} from 'react-native';

import Icon from '../Icon';
import {follow, useClock} from '../motion';
import {ActionProps} from './shared';

// Rattles, as if someone had tried the handle.
const Lock = ({color}: ActionProps) => {
  const clock = useClock(600, {delay: 420});
  return (
    <Animated.View
      style={{
        transform: [
          {
            rotate: follow(
              clock,
              t => `${Math.sin(t * Math.PI * 6) * 14 * (1 - t)}deg`,
            ),
          },
        ],
      }}>
      <Icon name="lockBig" color={color} />
    </Animated.View>
  );
};

export default Lock;
