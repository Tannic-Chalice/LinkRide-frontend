import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {colors} from '../theme';

type Props = {
  label: string;
  onColor?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
};

export default function ToggleSwitch({
  label,
  onColor = colors.switchOn,
  value,
  onValueChange,
}: Props) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{checked: value}}
      hitSlop={14}
      onPress={() => onValueChange(!value)}
      style={[
        styles.track,
        value ? [styles.on, {backgroundColor: onColor}] : styles.off,
      ]}>
      <View style={styles.knob} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 34,
    height: 15.3,
    borderRadius: 8.5,
    paddingHorizontal: 1.7,
    justifyContent: 'center',
  },
  on: {
    alignItems: 'flex-end',
  },
  off: {
    alignItems: 'flex-start',
    backgroundColor: colors.handle,
  },
  knob: {
    width: 11.9,
    height: 11.9,
    borderRadius: 5.95,
    backgroundColor: colors.white,
    elevation: 1,
  },
});
