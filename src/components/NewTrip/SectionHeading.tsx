import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors, fonts} from '../../theme';

type Props = {
  title: string;
  description: string;
};

export default function SectionHeading({title, description}: Props) {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.description} textBreakStrategy="simple">
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingLeft: 23,
    paddingRight: 15,
  },
  title: {
    fontFamily: fonts.formMedium,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.1,
    color: colors.black,
  },
  description: {
    marginTop: 2,
    fontFamily: fonts.headingLight,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textBody,
    includeFontPadding: false,
  },
});
