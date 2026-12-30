import React, {useRef, useState} from 'react';
import {PanResponder, StyleSheet, View} from 'react-native';

import {colors} from '../theme';

const THUMB = 38;
const DONE_AT = 0.85;

type Props = {
  label: string;
  onConfirm: () => void;
};

export default function SlideToConfirm({label, onConfirm}: Props) {
  const [width, setWidth] = useState(0);
  const [offset, setOffset] = useState(0);
  const range = Math.max(0, width - THUMB);

  // The responder is created once, so it reads the latest values from a ref.
  const latest = useRef({range, onConfirm});
  latest.current = {range, onConfirm};

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_event, {dx}) =>
        setOffset(Math.min(latest.current.range, Math.max(0, dx))),
      onPanResponderRelease: (_event, {dx}) => {
        if (latest.current.range > 0 && dx >= latest.current.range * DONE_AT) {
          setOffset(latest.current.range);
          latest.current.onConfirm();
        } else {
          setOffset(0);
        }
      },
      onPanResponderTerminate: () => setOffset(0),
    }),
  ).current;

  return (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityActions={[{name: 'activate'}]}
      onAccessibilityAction={onConfirm}
      style={styles.track}
      onLayout={event => setWidth(event.nativeEvent.layout.width)}
      {...responder.panHandlers}>
      <View pointerEvents="none" style={[styles.fill, {width: offset + THUMB}]}>
        <View style={styles.thumb} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.outline,
  },
  fill: {
    height: THUMB,
    borderRadius: THUMB / 2,
    alignItems: 'flex-end',
    backgroundColor: colors.primary,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.white,
    elevation: 3,
  },
});
