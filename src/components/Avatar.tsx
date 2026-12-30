import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors, fonts} from '../theme';

type Props = {
  name: string;
  size: number;
};

// TODO(backend): show the person's photo once profiles have one.
export default function Avatar({name, size}: Props) {
  return (
    <View
      style={[styles.circle, {width: size, height: size, borderRadius: size}]}>
      <Text style={[styles.initial, {fontSize: size * 0.4}]}>
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  initial: {
    fontFamily: fonts.formSemiBold,
    color: colors.primary,
  },
});
