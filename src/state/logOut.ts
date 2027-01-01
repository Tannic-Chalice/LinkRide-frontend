import AsyncStorage from '@react-native-async-storage/async-storage';

import {ApiError} from '../services/api';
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

// For calls that end the login themselves. If the reply is lost, the retry is
// refused, and the phone still has to be cleared.
export const logOutIfRefused = async (error: unknown) => {
  if (error instanceof ApiError && error.status === 401) {
    await logOut();
  }
  throw error;
};
