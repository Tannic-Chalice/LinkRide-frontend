import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import BackIcon from '../assets/images/Wallet/back.svg';
import {colors} from '../theme';
import MapPlaceholder from './MapPlaceholder';

const OVERLAP = 28;

type Props = {
  onBack: () => void;
  children: React.ReactNode;
};

// A map with the trip's details in a sheet below it.
export default function TripMapScreen({onBack, children}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={styles.map}>
        <MapPlaceholder route />
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={[styles.back, {top: insets.top + 16}]}
          onPress={onBack}>
          <BackIcon />
        </TouchableOpacity>
      </View>
      <View style={styles.sheet}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{paddingBottom: insets.bottom + 20}}
          showsVerticalScrollIndicator={false}>
          <View style={styles.inner}>{children}</View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  map: {
    flex: 1,
    overflow: 'hidden',
  },
  back: {
    position: 'absolute',
    left: 22,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    elevation: 4,
  },
  sheet: {
    maxHeight: '65%',
    marginTop: -OVERLAP - 33,
  },
  scroll: {
    flexGrow: 0,
  },
  inner: {
    // Leaves room for a picture that sticks out above the sheet.
    marginTop: 33,
    borderTopLeftRadius: OVERLAP,
    borderTopRightRadius: OVERLAP,
    backgroundColor: colors.white,
  },
});
