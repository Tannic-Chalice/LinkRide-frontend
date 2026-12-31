import React, {ReactNode} from 'react';
import {Animated, StyleProp, ViewStyle} from 'react-native';

import {follow, useClock} from './motion';

// Swells gently, again and again, to show that something is still open.
const Pulse = ({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) => {
  const clock = useClock(1400, {loop: true});
  return (
    <Animated.View
      style={[
        style,
        {
          transform: [
            {scale: follow(clock, t => 1 + 0.08 * Math.sin(Math.PI * t) ** 2)},
          ],
        },
      ]}>
      {children}
    </Animated.View>
  );
};

export default Pulse;
