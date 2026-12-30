import React from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import BackIcon from '../assets/images/Wallet/back.svg';
import {colors, fonts} from '../theme';

type Props = {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
};

export default function WhiteScreen({title, onBack, children}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={styles.header}>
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
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 24,
    paddingHorizontal: 25,
  },
  title: {
    flex: 1,
    fontFamily: fonts.formSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.black,
  },
});
