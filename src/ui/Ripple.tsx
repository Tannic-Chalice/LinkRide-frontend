import React, {ReactNode} from 'react';
import {Animated, StyleSheet, View} from 'react-native';

import {follow, useClock} from './motion';

const RINGS = 3;

// Rings that keep spreading out from whatever it wraps, while waiting.
const Ripple = ({size, children}: {size: number; children: ReactNode}) => {
  const clock = useClock(2100, {loop: true});
  return (
    <View style={styles.center}>
      {Array.from({length: RINGS}, (_, index) => {
        // Each ring is a third of the way behind the one before.
        const along = (t: number) => (t + index / RINGS) % 1;
        return (
          <Animated.View
            key={index}
            pointerEvents="none"
            style={[
              styles.ring,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                // The clock rests at 1, where the rings must not show.
                opacity: follow(clock, t =>
                  t === 1 ? 0 : 0.3 * (1 - along(t)),
                ),
                transform: [
                  {scale: follow(clock, t => 0.8 + 0.8 * along(t))},
                ],
              },
            ]}
          />
        );
      })}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  center: {alignItems: 'center', justifyContent: 'center'},
  ring: {position: 'absolute', backgroundColor: 'white'},
});

export default Ripple;
