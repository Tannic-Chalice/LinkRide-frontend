import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import BellIcon from '../../assets/images/HomeScreen/Dashboard/bell.svg';
import LocationIcon from '../../assets/images/HomeScreen/Dashboard/location.svg';
import {colors, fonts} from '../../theme';
import ToggleSwitch from '../ToggleSwitch';

// Height below the status bar, and how far the sheet overlaps the photo.
const CONTENT_HEIGHT = 211;
export const SHEET_OVERLAP = 30;

type Props = {
  name: string;
  driverId: string;
  vehicleNumber: string;
  address: string;
  online: boolean;
  onOnlineChange: (online: boolean) => void;
  onNotificationsPress: () => void;
};

export default function Header({
  name,
  driverId,
  vehicleNumber,
  address,
  online,
  onOnlineChange,
  onNotificationsPress,
}: Props) {
  const insets = useSafeAreaInsets();
  const {width} = useWindowDimensions();

  const height = insets.top + CONTENT_HEIGHT + SHEET_OVERLAP;
  // The photo is 483x322, offset (-54, -31), in the 375pt wide design.
  const scale = width / 375;
  const photo = {
    width: 483 * scale,
    height: Math.max(322 * scale, height + 31 * scale),
    left: -54 * scale,
    top: -31 * scale,
  };

  return (
    <View style={[styles.container, {height, paddingTop: insets.top + 3}]}>
      <Image
        source={require('../../assets/images/HomeScreen/Dashboard/hero.jpg')}
        style={[styles.photo, photo]}
      />
      <View style={styles.overlay} />

      <View style={styles.addressRow}>
        <View style={styles.addressText}>
          <Text style={styles.addressLabel}>Current Address</Text>
          <Text style={styles.address} numberOfLines={1}>
            {address}
          </Text>
        </View>
        <LocationIcon />
      </View>

      <View style={styles.bottom}>
        <View style={styles.welcomeUnderline}>
          <Text style={styles.welcome}>WELCOME</Text>
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.detail}>
          Driver ID: <Text style={styles.detailValue}>{driverId}</Text>
        </Text>
        <Text style={styles.detail}>
          Vehicle Number:{' '}
          <Text style={styles.detailValue}>{vehicleNumber}</Text>
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            hitSlop={12}
            onPress={onNotificationsPress}>
            <BellIcon />
          </TouchableOpacity>
          <ToggleSwitch
            label="Available for trips"
            value={online}
            onValueChange={onOnlineChange}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'space-between',
    paddingBottom: SHEET_OVERLAP + 17,
  },
  photo: {
    position: 'absolute',
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.heroOverlay,
  },
  addressRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingLeft: 19,
    paddingRight: 17,
  },
  addressText: {
    flexShrink: 1,
    alignItems: 'flex-end',
    marginTop: 3,
    marginRight: 4,
  },
  addressLabel: {
    fontFamily: fonts.heading,
    fontSize: 7,
    lineHeight: 8,
    color: colors.white,
    includeFontPadding: false,
  },
  address: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 11,
    lineHeight: 13,
    color: colors.white,
    includeFontPadding: false,
  },
  bottom: {
    paddingLeft: 19,
    paddingRight: 11,
  },
  welcomeUnderline: {
    alignSelf: 'flex-start',
    minWidth: 125,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.white,
  },
  welcome: {
    fontFamily: fonts.heading,
    fontSize: 22,
    lineHeight: 33,
    letterSpacing: 0.1,
    color: colors.white,
    includeFontPadding: false,
  },
  name: {
    marginTop: 7,
    fontFamily: fonts.heading,
    fontSize: 15,
    lineHeight: 23,
    letterSpacing: 0.1,
    color: colors.white,
    includeFontPadding: false,
  },
  detail: {
    marginLeft: 1,
    fontFamily: fonts.heading,
    fontSize: 8,
    lineHeight: 11,
    letterSpacing: 0.1,
    color: colors.white,
    includeFontPadding: false,
  },
  detailValue: {
    fontFamily: fonts.headingBold,
    fontSize: 6,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 21,
  },
});
