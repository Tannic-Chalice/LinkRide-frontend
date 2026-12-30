import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import {colors, fonts} from '../theme';
import {StandInIcon} from './StandInIcons';

const ROWS = [
  [
    ['1', ''],
    ['2', 'ABC'],
    ['3', 'DEF'],
  ],
  [
    ['4', 'GHI'],
    ['5', 'JKL'],
    ['6', 'MNO'],
  ],
  [
    ['7', 'PQRS'],
    ['8', 'TUV'],
    ['9', 'WXYZ'],
  ],
];

type Props = {
  onDigit: (digit: string) => void;
  onDelete: () => void;
};

export default function KeyPad({onDigit, onDelete}: Props) {
  const renderKey = (digit: string, letters: string) => (
    <TouchableOpacity
      key={digit}
      accessibilityRole="button"
      accessibilityLabel={digit}
      style={styles.key}
      onPress={() => onDigit(digit)}>
      <Text style={styles.digit}>{digit}</Text>
      {letters !== '' && <Text style={styles.letters}>{letters}</Text>}
    </TouchableOpacity>
  );

  return (
    <View style={styles.pad}>
      {ROWS.map(row => (
        <View key={row[0][0]} style={styles.row}>
          {row.map(([digit, letters]) => renderKey(digit, letters))}
        </View>
      ))}
      <View style={styles.row}>
        <View style={styles.space} />
        {renderKey('0', '')}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Delete"
          style={styles.space}
          onPress={onDelete}>
          <StandInIcon name="backspace" color={colors.textBody} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: {
    gap: 7,
    padding: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 6,
  },
  key: {
    flex: 1,
    height: 46,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    elevation: 1,
  },
  space: {
    flex: 1,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: {
    fontFamily: fonts.form,
    fontSize: 24,
    lineHeight: 28,
    color: colors.black,
    includeFontPadding: false,
  },
  letters: {
    fontFamily: fonts.formBold,
    fontSize: 9,
    lineHeight: 11,
    letterSpacing: 1.5,
    color: colors.black,
    includeFontPadding: false,
  },
});
