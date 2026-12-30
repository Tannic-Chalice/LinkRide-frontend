import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {Nav} from '../navigation/routes';
import {getMode} from '../state/mode';
import {openOfferRide} from '../state/offer';
import Icon, {IconName} from './Icon';
import {Txt} from './Text';
import {colors} from './theme';

export type Tab = 'Rides' | 'Trips' | 'Wallet' | 'Me';

// How much room the bar takes up at the bottom of a screen.
export const NAV_SPACE = 106;

const ICONS: Record<Tab, IconName> = {
  Rides: 'rides',
  Trips: 'trips',
  Wallet: 'wallet',
  Me: 'user',
};

const BottomNav = ({active}: {active: Tab | 'none'}) => {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();

  const open = (tab: Tab) => {
    if (tab === 'Rides') {
      navigation.navigate(getMode() === 'driving' ? 'DriverHome' : 'Home');
    } else {
      navigation.navigate(tab);
    }
  };

  const item = (tab: Tab) => {
    const selected = tab === active;
    const color = selected ? colors.lime : colors.white;
    return (
      <Pressable
        key={tab}
        accessibilityRole="tab"
        accessibilityLabel={tab}
        accessibilityState={{selected}}
        onPress={() => open(tab)}
        style={[styles.item, selected && styles.selected]}>
        <Icon name={ICONS[tab]} color={color} />
        <Txt
          size={11}
          weight="semibold"
          color={color}
          maxFontSizeMultiplier={1}
          style={!selected && styles.idle}>
          {tab}
        </Txt>
      </Pressable>
    );
  };

  return (
    <View style={[styles.bar, {bottom: 16 + insets.bottom}]}>
      {item('Rides')}
      {item('Trips')}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Offer a ride"
        onPress={() => openOfferRide(navigation)}
        style={[styles.plus, active === 'none' && styles.plusOn]}>
        <Icon name="plus" />
      </Pressable>
      {item('Wallet')}
      {item('Me')}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 14,
    right: 14,
    height: 76,
    borderRadius: 38,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.ink,
  },
  item: {
    width: 60,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  selected: {backgroundColor: 'rgba(255, 255, 255, 0.14)'},
  idle: {opacity: 0.7},
  plus: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lime,
  },
  plusOn: {borderWidth: 3, borderColor: colors.white},
});

export default BottomNav;
