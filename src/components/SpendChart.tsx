import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Defs, LinearGradient, Path, Stop} from 'react-native-svg';

import {colors} from '../theme';

const HEIGHT = 150;
const PADDING = 6;

type Props = {
  values: number[];
};

export default function SpendChart({values}: Props) {
  const [width, setWidth] = useState(0);
  const max = Math.max(...values, 1);
  const total = values.reduce((sum, value) => sum + value, 0);

  const points = values.map((value, index) => ({
    x: (index / (values.length - 1)) * width,
    y: HEIGHT - PADDING - (value / max) * (HEIGHT - PADDING * 2),
  }));
  // Flat control points keep each curve between the two values it joins.
  const line = points
    .map(({x, y}, index) => {
      if (index === 0) {
        return `M${x} ${y}`;
      }
      const previous = points[index - 1];
      const middle = (previous.x + x) / 2;
      return `C${middle} ${previous.y} ${middle} ${y} ${x} ${y}`;
    })
    .join(' ');

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Spending chart, total ₹${total}`}
      style={styles.container}
      onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && (
        <Svg width={width} height={HEIGHT}>
          <Defs>
            <LinearGradient id="spend" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.primary} stopOpacity={0.3} />
              <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path
            d={`${line} L${width} ${HEIGHT} L0 ${HEIGHT} Z`}
            fill="url(#spend)"
          />
          <Path
            d={line}
            fill="none"
            stroke={colors.primary}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: HEIGHT,
  },
});
