import {Alert} from 'react-native';
import {NavigationProp} from '@react-navigation/native';

import {RootStackParamList} from './types';

export type TabName = 'Home' | 'Wallet' | 'Chats' | 'Profile';

// TODO: navigate to the matching screen once each one is built.
export const showComingSoon = (title: string) =>
  Alert.alert(title, 'This screen is coming soon.');

export const openTab = (
  navigation: Pick<NavigationProp<RootStackParamList>, 'navigate'>,
  tab: TabName,
) => {
  navigation.navigate(tab);
};
