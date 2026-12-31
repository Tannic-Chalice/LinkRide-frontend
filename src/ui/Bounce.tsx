import React, {ReactNode, useEffect, useState} from 'react';
import {Animated, Easing} from 'react-native';

import {isStill} from './motion';

// Springs from `from` times its size back to normal each time `when` turns on.
const Bounce = ({
  when,
  from,
  delay = 0,
  children,
}: {
  when: boolean;
  from: number;
  delay?: number;
  children: ReactNode;
}) => {
  const [scale] = useState(() => new Animated.Value(1));
  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    let gone = false;
    if (when) {
      isStill().then(still => {
        if (gone || still) {
          return;
        }
        scale.setValue(from);
        animation = Animated.timing(scale, {
          toValue: 1,
          duration: 380,
          delay,
          easing: Easing.out(Easing.back(3)),
          useNativeDriver: true,
        });
        animation.start();
      });
    }
    return () => {
      gone = true;
      animation?.stop();
      scale.setValue(1);
    };
  }, [scale, when, from, delay]);
  return (
    <Animated.View style={{transform: [{scale}]}}>{children}</Animated.View>
  );
};

export default Bounce;
