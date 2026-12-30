import AsyncStorage from '@react-native-async-storage/async-storage';

import {Place} from '../services/places';

// The last places chosen on this phone, newest first.
export const RECENTS_KEY = 'recentPlaces';
const MAX = 5;

export const getRecents = async (): Promise<Place[]> => {
  try {
    return JSON.parse((await AsyncStorage.getItem(RECENTS_KEY)) ?? '[]');
  } catch {
    return [];
  }
};

export const addRecent = async (place: Place) => {
  const others = (await getRecents()).filter(
    ({address}) => address !== place.address,
  );
  await AsyncStorage.setItem(
    RECENTS_KEY,
    JSON.stringify([place, ...others].slice(0, MAX)),
  );
};
