import React, {ComponentProps, useEffect, useState} from 'react';

import {isStill} from './motion';
import {Title} from './Text';

const TICK = 50;
// The first digit settles after this many ticks, each later one a bit after.
const FIRST = 6;
const EACH = 3;

// What the value looks like `tick` steps into rolling towards it.
export const rolled = (value: string, tick: number) => {
  let digit = 0;
  return value.replace(/\d/g, found => {
    const left = Math.max(0, FIRST + EACH * digit++ - tick);
    return String((Number(found) + 10 - (left % 10)) % 10);
  });
};

const ticksFor = (value: string) =>
  FIRST + EACH * Math.max(0, value.replace(/\D/g, '').length - 1);

// A big number whose digits roll into place, when it appears and whenever it
// changes.
const RollingTitle = ({
  value,
  ...props
}: Omit<ComponentProps<typeof Title>, 'children'> & {value: string}) => {
  const [rolling, setRolling] = useState<string | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let gone = false;
    isStill().then(still => {
      if (gone || still) {
        return;
      }
      let tick = 0;
      setRolling(rolled(value, tick));
      timer = setInterval(() => {
        tick += 1;
        if (tick >= ticksFor(value)) {
          clearInterval(timer);
          setRolling(null);
        } else {
          setRolling(rolled(value, tick));
        }
      }, TICK);
    });
    return () => {
      gone = true;
      clearInterval(timer);
      setRolling(null);
    };
  }, [value]);
  return (
    <Title accessibilityLabel={value} {...props}>
      {rolling ?? value}
    </Title>
  );
};

export default RollingTitle;
