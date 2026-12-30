import React, {useRef, useState} from 'react';
import {PanResponder, StyleSheet, View} from 'react-native';

import ThumbIcon from '../../assets/images/Wallet/sliderThumb.svg';
import {colors} from '../../theme';

const THUMB = 21;

type Props = {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
};

export default function AmountSlider({value, min, max, step, onChange}: Props) {
  const [width, setWidth] = useState(0);

  const clamp = (next: number) => Math.min(max, Math.max(min, next));

  const setFromPosition = (x: number) => {
    if (width > THUMB) {
      const ratio = (x - THUMB / 2) / (width - THUMB);
      const steps = Math.round((ratio * (max - min)) / step);
      onChange(clamp(min + steps * step));
    }
  };

  // The responder is created once, so it reads the latest handler from a ref.
  const handler = useRef(setFromPosition);
  handler.current = setFromPosition;
  const startX = useRef(0);

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: event => {
        startX.current = event.nativeEvent.locationX;
        handler.current(startX.current);
      },
      onPanResponderMove: (_event, gesture) =>
        handler.current(startX.current + gesture.dx),
    }),
  ).current;

  const thumbLeft = ((value - min) / (max - min)) * Math.max(0, width - THUMB);

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Deposit amount"
      accessibilityValue={{min, max, now: value}}
      accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]}
      onAccessibilityAction={event =>
        onChange(
          clamp(
            value +
              (event.nativeEvent.actionName === 'increment' ? step : -step),
          ),
        )
      }
      style={styles.container}
      onLayout={event => setWidth(event.nativeEvent.layout.width)}
      {...responder.panHandlers}>
      <View pointerEvents="none" style={styles.track} />
      <View pointerEvents="none" style={[styles.thumb, {left: thumbLeft}]}>
        <ThumbIcon />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 41,
    justifyContent: 'center',
  },
  track: {
    height: 4,
    borderRadius: 13,
    backgroundColor: colors.outline,
  },
  thumb: {
    position: 'absolute',
    top: 10,
  },
});
