import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import HomeInactiveIcon from '../assets/images/BottomNav/homeInactive.svg';
import ProfileActiveIcon from '../assets/images/BottomNav/profileActive.svg';
import WalletActiveIcon from '../assets/images/BottomNav/walletActive.svg';
import ChatIcon from '../assets/images/HomeScreen/Dashboard/chat.svg';
import HomeIcon from '../assets/images/HomeScreen/Dashboard/home.svg';
import ProfileIcon from '../assets/images/HomeScreen/Dashboard/profile.svg';
import WalletIcon from '../assets/images/HomeScreen/Dashboard/wallet.svg';
import {TabName} from '../navigation/openTab';
import {colors, fonts} from '../theme';

const TABS: {
  name: TabName;
  Icon: typeof HomeIcon;
  ActiveIcon: typeof HomeIcon;
}[] = [
  {name: 'Home', Icon: HomeInactiveIcon, ActiveIcon: HomeIcon},
  {name: 'Wallet', Icon: WalletIcon, ActiveIcon: WalletActiveIcon},
  {name: 'Chats', Icon: ChatIcon, ActiveIcon: ChatIcon},
  {name: 'Profile', Icon: ProfileIcon, ActiveIcon: ProfileActiveIcon},
];

type Props = {
  active: TabName;
  onTabPress: (tab: TabName) => void;
};

export default function BottomNav({active, onTabPress}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {paddingBottom: insets.bottom}]}>
      {TABS.map(({name, Icon, ActiveIcon}) =>
        name === active ? (
          <View
            key={name}
            accessible
            accessibilityRole="tab"
            accessibilityLabel={name}
            accessibilityState={{selected: true}}
            style={[styles.tab, styles.activeTab]}>
            <ActiveIcon />
            {/* Only the Home tab shows its name in the design. */}
            {name === 'Home' && <Text style={styles.activeLabel}>Home</Text>}
          </View>
        ) : (
          <TouchableOpacity
            key={name}
            accessibilityRole="tab"
            accessibilityLabel={name}
            style={styles.tab}
            onPress={() => onTabPress(name)}>
            <Icon />
          </TouchableOpacity>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 28,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: colors.primarySoft,
  },
  tab: {
    flex: 1,
    height: 75,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    borderTopWidth: 2,
    borderTopColor: colors.primary,
  },
  activeLabel: {
    marginTop: 5,
    fontFamily: fonts.nav,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0.1,
    color: colors.primary,
    includeFontPadding: false,
  },
});
