import React from 'react';
import {Animated, StyleSheet, View} from 'react-native';

import {easeOut, follow, useClock} from './motion';
import {colors} from './theme';

const DOTS = [
  colors.lime,
  colors.pink,
  colors.orange,
  colors.blue,
  colors.white,
  colors.orange,
];

// Coloured dots that fly out from the middle of its parent, once.
const Burst = () => {
  const clock = useClock(700, {delay: 500});
  return (
    <View style={styles.middle} pointerEvents="none">
      {DOTS.map((color, index) => {
        const angle = (index / DOTS.length) * Math.PI * 2 - Math.PI / 2;
        const far = (t: number) => 128 * easeOut(t);
        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                backgroundColor: color,
                transform: [
                  {translateX: follow(clock, t => Math.cos(angle) * far(t))},
                  {translateY: follow(clock, t => Math.sin(angle) * far(t))},
                  // Nothing at both ends, so there is nothing left behind.
                  {scale: follow(clock, t => Math.sin(Math.PI * t))},
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  middle: {position: 'absolute', top: 71, left: 71},
  dot: {position: 'absolute', width: 18, height: 18, borderRadius: 9},
});

export default Burst;
