import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import AboutIcon from '../../assets/images/Profile/about.svg';
import AccountIcon from '../../assets/images/Profile/account.svg';
import AddressIcon from '../../assets/images/Profile/address.svg';
import ChatIcon from '../../assets/images/Profile/chat.svg';
import ChevronIcon from '../../assets/images/Profile/chevron.svg';
import NotificationIcon from '../../assets/images/Profile/notification.svg';
import PrivacyIcon from '../../assets/images/Profile/privacy.svg';
import StatusIcon from '../../assets/images/Profile/status.svg';
import StorageIcon from '../../assets/images/Profile/storage.svg';
import BottomNav from '../../components/BottomNav';
import GradientScreen from '../../components/GradientScreen';
import ProfileHeader from '../../components/Profile/ProfileHeader';
import {openTab, showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

const MENU: {
  title: string;
  Icon: typeof AboutIcon;
  screen?: 'Addresses' | 'Status' | 'Notifications' | 'About';
}[] = [
  {title: 'Account', Icon: AccountIcon},
  {title: 'Addresses Book', Icon: AddressIcon, screen: 'Addresses'},
  {title: 'Status', Icon: StatusIcon, screen: 'Status'},
  {title: 'Notification', Icon: NotificationIcon, screen: 'Notifications'},
  {title: 'Chat settings', Icon: ChatIcon},
  {title: 'Data and storage', Icon: StorageIcon},
  {title: 'Privacy and security', Icon: PrivacyIcon},
  {title: 'About', Icon: AboutIcon, screen: 'About'},
];

export default function ProfileScreen({navigation}: Props) {
  return (
    <GradientScreen>
      <ProfileHeader />
      <ScrollView
        contentContainerStyle={styles.menu}
        showsVerticalScrollIndicator={false}>
        {MENU.map(({title, Icon, screen}) => (
          <TouchableOpacity
            key={title}
            accessibilityRole="button"
            accessibilityLabel={title}
            style={styles.item}
            onPress={() =>
              screen ? navigation.navigate(screen) : showComingSoon(title)
            }>
            <View style={styles.icon}>
              <Icon />
            </View>
            <Text style={styles.itemText}>{title}</Text>
            <ChevronIcon />
          </TouchableOpacity>
        ))}
      </ScrollView>
      <BottomNav
        active="Profile"
        onTabPress={tab => openTab(navigation, tab)}
      />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  menu: {
    paddingTop: 16,
    paddingBottom: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    paddingHorizontal: 32,
  },
  icon: {
    width: 24,
    alignItems: 'center',
  },
  itemText: {
    flex: 1,
    marginLeft: 16,
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
