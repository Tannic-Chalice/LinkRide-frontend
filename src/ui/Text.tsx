import React from 'react';
import {Text, TextProps} from 'react-native';

import {colors, fonts, scale} from './theme';

type Props = TextProps & {size?: number; color?: string; center?: boolean};

// Headings and other display type. Shrinks rather than wrapping in the middle
// of a word when `lines` is given.
export const Title = ({
  size = 52,
  color = colors.ink,
  center,
  lines,
  weight = 'display',
  style,
  ...props
}: Props & {lines?: number; weight?: 'display' | 'displayBold'}) => {
  const fontSize = size * scale;
  return (
    <Text
      numberOfLines={lines}
      adjustsFontSizeToFit={!!lines}
      minimumFontScale={0.5}
      maxFontSizeMultiplier={1}
      {...props}
      style={[
        {
          fontFamily: fonts[weight],
          fontSize,
          lineHeight: Math.round(fontSize * (size > 30 ? 1 : 1.2)),
          letterSpacing: -0.02 * fontSize,
          color,
          includeFontPadding: false,
          textAlign: center ? 'center' : undefined,
        },
        style,
      ]}
    />
  );
};

export const Txt = ({
  size = 14,
  color = colors.ink,
  weight = 'medium',
  center,
  style,
  ...props
}: Props & {weight?: 'regular' | 'medium' | 'semibold' | 'bold'}) => (
  <Text
    maxFontSizeMultiplier={1.3}
    {...props}
    style={[
      {
        fontFamily: fonts[weight],
        fontSize: size,
        lineHeight: Math.round(size * 1.35),
        color,
        includeFontPadding: false,
        textAlign: center ? 'center' : undefined,
      },
      style,
    ]}
  />
);
