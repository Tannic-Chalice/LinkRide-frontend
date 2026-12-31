import React from 'react';
import {Animated} from 'react-native';
import Svg, {Path} from 'react-native-svg';

import {easeOut, follow, useClock} from '../motion';
import {ActionProps, line} from './shared';

const Drawn = Animated.createAnimatedComponent(Path);
// The length of the path below.
const LENGTH = 61;

// The tick draws itself.
const Tick = ({color}: ActionProps) => {
  const clock = useClock(380, {delay: 300, native: false});
  return (
    <Svg width={64} height={64}>
      <Drawn
        d="M10.67 32L24 45.33L53.33 16"
        {...line(color)}
        strokeDasharray={[LENGTH, LENGTH]}
        strokeDashoffset={follow(clock, t => LENGTH * (1 - easeOut(t)))}
      />
    </Svg>
  );
};

export default Tick;
