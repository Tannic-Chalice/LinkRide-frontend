import React from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Circle, Path, Rect} from 'react-native-svg';

import {colors} from '../theme';

const ROADS =
  'M-10 90 L410 40M-10 220 L410 170M-10 350 L410 310M-10 480 L410 440M60 -10 L30 610M160 -10 L150 610M330 -10 L370 610M-10 560 L260 -10M230 610 L410 240';

type Props = {
  route?: boolean;
};

// PLACEHOLDER: a drawing, not a real map. Replace it with a maps library.
export default function MapPlaceholder({route = false}: Props) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Sample map"
      style={StyleSheet.absoluteFill}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 600"
        preserveAspectRatio="xMidYMid slice">
        <Rect width={400} height={600} fill={colors.mapLand} />
        <Path
          d="M170 200h120l-10 90h-115zM20 380h110v70H25z"
          fill={colors.mapPark}
        />
        <Path d={ROADS} stroke={colors.white} strokeWidth={9} fill="none" />
        {route && (
          <>
            <Path
              d="M155 200 L152 330 L255 322 L262 420"
              stroke={colors.mapRoute}
              strokeWidth={6}
              strokeLinejoin="round"
              fill="none"
            />
            <Circle
              cx={155}
              cy={200}
              r={9}
              fill={colors.white}
              stroke={colors.mapRoute}
              strokeWidth={5}
            />
          </>
        )}
        <Path
          transform={route ? 'translate(262 420)' : 'translate(200 300)'}
          d="M0 0C-5 -11 -14 -17 -14 -28a14 14 0 0 1 28 0C14 -17 5 -11 0 0z"
          fill={colors.expense}
        />
      </Svg>
    </View>
  );
}
