import AsyncStorage from '@react-native-async-storage/async-storage';

// Whether the Rides tab shows rides to take, or rides to give.
export type Mode = 'riding' | 'driving';

const KEY = 'mode';
let mode: Mode = 'riding';

export const getMode = () => mode;

export const setMode = (next: Mode) => {
  mode = next;
  AsyncStorage.setItem(KEY, next).catch(() => {});
};

export const loadMode = async () => {
  mode = (await AsyncStorage.getItem(KEY)) === 'driving' ? 'driving' : 'riding';
  return mode;
};
