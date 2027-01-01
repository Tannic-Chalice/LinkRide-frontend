// The last answer each screen got, so that it can be drawn at once while a fresh
// one is on the way. It is saved on the phone to outlast a restart.
import AsyncStorage from '@react-native-async-storage/async-storage';

import {forgetPhotos} from '../state/photoLinks';

const STORE_KEY = 'lastSeen';
// Anything older says more about yesterday than today.
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

type Entry = {at: number; value: unknown};

const entries = new Map<string, Entry>();
// Goes up at each log out, so that a late answer for the last person is dropped.
let owner = 0;

// JSON turns dates into text, so mark them to be turned back.
function markDates(this: any, key: string, value: unknown) {
  return this[key] instanceof Date ? {$date: value} : value;
}

const readDates = (_key: string, value: any) =>
  typeof value?.$date === 'string' ? new Date(value.$date) : value;

export const recall = <T>(key: string) =>
  entries.get(key)?.value as T | undefined;

// Call before loading. The returned function keeps what was loaded.
export const keeper = (key: string) => {
  const asked = owner;
  return (value: unknown) => {
    if (asked !== owner) {
      return;
    }
    entries.set(key, {at: Date.now(), value});
    AsyncStorage.setItem(
      STORE_KEY,
      JSON.stringify([...entries], markDates),
    ).catch(() => {});
  };
};

// Brings back what was saved before the app was closed.
export const restore = async () => {
  try {
    const saved = await AsyncStorage.getItem(STORE_KEY);
    const list: [string, Entry][] = saved ? JSON.parse(saved, readDates) : [];
    list
      .filter(([, {at}]) => Date.now() - at < MAX_AGE_MS)
      .forEach(([key, entry]) => entries.set(key, entry));
  } catch {
    // Without it, screens just load as they do the first time.
  }
};

export const forgetAll = async () => {
  owner++;
  entries.clear();
  forgetPhotos();
  await AsyncStorage.removeItem(STORE_KEY).catch(() => {});
};
