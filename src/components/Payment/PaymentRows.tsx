import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors, fonts} from '../../theme';

type Props = {
  rows: [string, string][];
};

export default function PaymentRows({rows}: Props) {
  return (
    <View style={styles.rows}>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.row}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  rows: {
    gap: 18,
    marginTop: 28,
    marginHorizontal: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  label: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    lineHeight: 19,
    color: colors.balance,
  },
  value: {
    flex: 1,
    textAlign: 'right',
    fontFamily: fonts.formSemiBold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.black,
  },
});
