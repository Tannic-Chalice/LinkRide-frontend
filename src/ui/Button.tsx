import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import Icon, {IconName} from './Icon';
import {Txt} from './Text';
import {colors, textOn} from './theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  busy?: boolean;
  disabled?: boolean;
  height?: number;
  style?: StyleProp<ViewStyle>;
  // For telling apart buttons that read the same.
  accessibilityLabel?: string;
};

export const Button = ({
  label,
  onPress,
  color = colors.ink,
  textColor = textOn(color),
  busy,
  disabled,
  height = 62,
  style,
  accessibilityLabel = label,
}: ButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    accessibilityState={{disabled: disabled || busy, busy}}
    disabled={disabled || busy}
    onPress={onPress}
    style={({pressed}) => [
      styles.button,
      {height, borderRadius: height / 2, backgroundColor: color},
      (pressed || disabled) && styles.dim,
      style,
    ]}>
    {busy ? (
      <ActivityIndicator color={textColor} />
    ) : (
      <Txt
        size={height > 50 ? 18 : 14}
        weight="bold"
        color={textColor}
        numberOfLines={1}
        adjustsFontSizeToFit
        center>
        {label}
      </Txt>
    )}
  </Pressable>
);

// A line of text that can be pressed.
export const Link = ({
  label,
  onPress,
  color = colors.ink,
  size = 14,
  align = 'center',
}: {
  label: string;
  onPress: () => void;
  color?: string;
  size?: number;
  align?: 'center' | 'flex-start' | 'flex-end';
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    hitSlop={6}
    style={({pressed}) => [
      styles.link,
      {alignSelf: align},
      pressed && styles.dim,
    ]}>
    <Txt size={size} weight="semibold" color={color} center>
      {label}
    </Txt>
  </Pressable>
);

export const Pill = ({
  label,
  onPress,
  color = colors.white,
  textColor = textOn(color),
}: {
  label: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    hitSlop={8}
    style={({pressed}) => [
      styles.pill,
      {backgroundColor: color},
      pressed && styles.dim,
    ]}>
    <Txt size={13} weight="bold" color={textColor}>
      {label}
    </Txt>
  </Pressable>
);

export const RoundButton = ({
  icon,
  label,
  onPress,
  color = colors.ink,
  iconColor = textOn(color),
  size = 48,
  dot,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  iconColor?: string;
  size?: number;
  // Marks that something new is waiting.
  dot?: boolean;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    hitSlop={4}
    style={({pressed}) => [
      styles.round,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
      },
      pressed && styles.dim,
    ]}>
    <Icon name={icon} color={iconColor} />
    {dot && <View style={styles.dot} />}
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  dim: {opacity: 0.6},
  link: {minHeight: 36, justifyContent: 'center'},
  pill: {
    height: 34,
    borderRadius: 17,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  round: {alignItems: 'center', justifyContent: 'center'},
  dot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.lime,
    borderWidth: 1,
    borderColor: colors.ink,
  },
});
