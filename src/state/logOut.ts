import AsyncStorage from '@react-native-async-storage/async-storage';

import {clearAuthData} from '../services/storage';
import {setMode} from './mode';
import {resetOffer} from './offer';
import {RECENTS_KEY} from './recents';

// Leaves nothing behind for the next person who uses this phone.
export const logOut = async () => {
  resetOffer();
  setMode('riding');
  await AsyncStorage.removeItem(RECENTS_KEY);
  await clearAuthData();
};
