import React from 'react';
import {Animated} from 'react-native';
import Svg, {Path} from 'react-native-svg';

import {easeOut, follow, useClock} from '../motion';
import {ActionProps, Box, line, Part} from './shared';

const Drawn = Animated.createAnimatedComponent(Path);
const ARCS = [
  'M5.33 24a39.8 39.8 0 0 1 53.34 0',
  'M13.33 34.67a26.67 26.67 0 0 1 37.34 0',
  'M24 45.33a13.33 13.33 0 0 1 16 0',
];
// The length of the line through them.
const LENGTH = 68;

// The arcs cut out one after another, then the line strikes through.
const Wifi = ({color}: ActionProps) => {
  const arcs = useClock(760, {delay: 350});
  const strike = useClock(300, {delay: 800, native: false});
  return (
    <Box>
      {ARCS.map((d, index) => {
        // 0 to 1 and back while it is this arc's turn.
        const out = (t: number) => {
          const local = (t - index * 0.22) / 0.55;
          return local > 0 && local < 1 ? Math.sin(local * Math.PI) : 0;
        };
        return (
          <Part
            key={d}
            d={d}
            color={color}
            style={{
              opacity: follow(arcs, t => 1 - 0.85 * out(t)),
              transform: [{translateY: follow(arcs, t => 5 * out(t))}],
            }}
          />
        );
      })}
      <Svg width={64} height={64}>
        <Drawn
          d="M8 8L56 56"
          {...line(color)}
          strokeDasharray={[LENGTH, LENGTH]}
          strokeDashoffset={follow(strike, t => LENGTH * (1 - easeOut(t)))}
        />
      </Svg>
    </Box>
  );
};

export default Wifi;
