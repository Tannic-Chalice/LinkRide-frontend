import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors, fonts} from '../../theme';

export default function OrDivider() {
  return (
    <View style={styles.container}>
      <View style={styles.line} />
      <Text style={styles.text}>or</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 40,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  text: {
    marginHorizontal: 4,
    fontFamily: fonts.formMedium,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.1,
    color: colors.divider,
  },
});
