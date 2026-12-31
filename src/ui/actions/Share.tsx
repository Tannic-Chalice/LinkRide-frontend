import React from 'react';

import {follow, useClock} from '../motion';
import {ActionProps, Box, Part} from './shared';

// The arrow lifts out of the tray and settles.
const Share = ({color}: ActionProps) => {
  const clock = useClock(650, {delay: 350});
  return (
    <Box>
      <Part d="M13.33 34.67V53.33H50.67V34.67" color={color} />
      <Part
        d="M32 40V10.67M42.67 21.33L32 10.67L21.33 21.33"
        color={color}
        style={{
          transform: [
            {
              translateY: follow(clock, t =>
                t < 0.55
                  ? 14 - 26 * (t / 0.55)
                  : -12 * (1 - (t - 0.55) / 0.45),
              ),
            },
          ],
        }}
      />
    </Box>
  );
};

export default Share;
