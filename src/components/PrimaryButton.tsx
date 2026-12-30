import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';

import {colors, fonts} from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'filled' | 'white';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function PrimaryButton({
  label,
  onPress,
  variant = 'filled',
  disabled = false,
  style,
}: Props) {
  const white = variant === 'white';

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{disabled}}
      disabled={disabled}
      style={[
        styles.button,
        white && styles.white,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}>
      <Text style={[styles.text, white && styles.whiteText]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  white: {
    backgroundColor: colors.white,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontFamily: fonts.formMedium,
    fontSize: 16,
    color: colors.white,
  },
  whiteText: {
    color: colors.primary,
  },
});
