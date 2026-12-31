import React, {ReactNode} from 'react';
import {Animated, StyleSheet, View, ViewStyle} from 'react-native';
import Svg, {Path} from 'react-native-svg';

export type ActionProps = {color: string; loop?: boolean};

// Icon parts are drawn on the same 64 x 64 box as the icons themselves.
export const Box = ({children}: {children: ReactNode}) => (
  <View style={styles.box}>{children}</View>
);

export const line = (color: string) => ({
  stroke: color,
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
});

// One part of an icon on its own layer, so that it can move by itself.
export const Part = ({
  d,
  color,
  style,
}: {
  d: string;
  color: string;
  style?: Animated.WithAnimatedValue<ViewStyle>;
}) => (
  <Animated.View style={[styles.layer, style]}>
    <Svg width={64} height={64}>
      <Path d={d} {...line(color)} />
    </Svg>
  </Animated.View>
);

const styles = StyleSheet.create({
  box: {width: 64, height: 64},
  layer: {position: 'absolute', top: 0, left: 0},
});
