import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import BackIcon from '../assets/images/Wallet/back.svg';
import {colors, fonts} from '../theme';

type Props = {
  title: string;
  onBack: () => void;
  children?: React.ReactNode;
};

export default function BackHeader({title, onBack, children}: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={12}
        onPress={onBack}>
        <BackIcon />
      </TouchableOpacity>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
    marginTop: 14,
    paddingLeft: 16,
    paddingRight: 27,
  },
  title: {
    flex: 1,
    marginLeft: -8,
    fontFamily: fonts.formMedium,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
});
