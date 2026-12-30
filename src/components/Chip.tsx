import React from 'react';
import {StyleSheet, Text, TouchableOpacity} from 'react-native';

import {colors, fonts} from '../theme';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function Chip({label, selected, onPress}: Props) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{selected}}
      style={[styles.chip, selected && styles.selected]}
      onPress={onPress}>
      <Text style={[styles.text, selected && styles.selectedText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 40,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  text: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.black,
  },
  selectedText: {
    color: colors.primary,
  },
});
