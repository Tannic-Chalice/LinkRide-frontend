import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import CollapseIcon from '../../assets/images/Profile/collapse.svg';
import {colors, fonts} from '../../theme';

type Props = {
  title: string;
  onBack: () => void;
};

export default function ProfileSubHeader({title, onBack}: Props) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Back to Profile"
      hitSlop={8}
      style={styles.back}
      onPress={onBack}>
      <View style={styles.icon}>
        <CollapseIcon />
      </View>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 9,
    marginBottom: 7,
    marginLeft: 24,
  },
  icon: {
    marginRight: 8,
    transform: [{rotate: '90deg'}],
  },
  text: {
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
