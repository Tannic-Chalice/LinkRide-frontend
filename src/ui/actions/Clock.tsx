import React from 'react';

import {follow, useClock} from '../motion';
import {ActionProps, Box, Part} from './shared';

const FACE =
  'M32 8a24 24 0 1 1 0 48a24 24 0 1 1 0-48';

// The hands run round and stop where the icon has them. A screen that is still
// waiting sends them round again and again.
const Clock = ({color, loop}: ActionProps) => {
  const clock = useClock(loop ? 4000 : 800, {delay: 300, loop});
  // Eases to a stop once, but keeps an even pace when it repeats.
  const turn = (turns: number) =>
    follow(clock, t => {
      const along = loop ? t : t * t * (3 - 2 * t);
      return `${360 * turns * along}deg`;
    });
  return (
    <Box>
      <Part d={FACE} color={color} />
      <Part
        d="M32 32V18.67"
        color={color}
        style={{transform: [{rotate: turn(loop ? 1 : 3)}]}}
      />
      <Part
        d="M32 32l8 5.33"
        color={color}
        style={{transform: [{rotate: turn(loop ? 0 : 1)}]}}
      />
    </Box>
  );
};

export default Clock;
