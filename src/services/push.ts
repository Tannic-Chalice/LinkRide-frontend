import {PermissionsAndroid, Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';

import {request} from './api';
import {pushToken} from './pushToken';
import {getAuthData} from './storage';

const ASKED_KEY = 'askedNotifications';
const POPUP = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;

// Before Android 13 there is nothing to ask for.
const mayNotify = async () =>
  (Platform.OS === 'android' && Platform.Version < 33) ||
  PermissionsAndroid.check(POPUP);

export const shouldAsk = async () =>
  !(await AsyncStorage.getItem(ASKED_KEY)) && !(await mayNotify());

export const rememberAsked = () => AsyncStorage.setItem(ASKED_KEY, 'yes');

export const askToNotify = async () => {
  await rememberAsked();
  await PermissionsAndroid.request(POPUP);
};

// Tells the server where to send this person's pushes. Missing one is not worth
// an error, as the app tries again the next time it opens.
export const registerPhone = async () => {
  try {
    const fcmToken = await pushToken();
    await request('/devices', {
      method: 'POST',
      body: {fcmToken, platform: 'ANDROID'},
    });
  } catch {}
};

const registerIfLoggedIn = async () => {
  if ((await getAuthData())?.accessToken) {
    await registerPhone();
  }
};

// For when the app opens. Returns a function that stops listening.
export const startPush = () => {
  (async () => {
    if ((await getAuthData())?.accessToken) {
      if (await shouldAsk()) {
        await askToNotify();
      }
      await registerPhone();
    }
  })();
  try {
    return messaging().onTokenRefresh(registerIfLoggedIn);
  } catch {
    return () => {};
  }
};
