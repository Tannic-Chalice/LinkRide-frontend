import React from 'react';
import {PermissionsAndroid, PermissionStatus} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';
import {jest} from '@jest/globals';
import renderer, {act} from 'react-test-renderer';

import App from '../App';
import {forgetAll} from '../src/services/cache';
import {resetOffer} from '../src/state/offer';
import {resetBackend, state, TOKEN} from './backend';

let tree: renderer.ReactTestRenderer;

// The newest screen is last, so later matches win.
export const findAll = (label: string, prop: string) =>
  tree.root.findAll(
    n => n.props.accessibilityLabel === label && n.props[prop] !== undefined,
  );

export const find = (label: string, prop: string) => {
  const matches = findAll(label, prop);
  if (!matches.length) {
    throw new Error(`Nothing labelled "${label}" on: ${text()}`);
  }
  return matches[matches.length - 1];
};

export const press = (label: string) =>
  act(async () => find(label, 'onPress').props.onPress());

export const type = (label: string, value: string) =>
  act(async () => find(label, 'onChangeText').props.onChangeText(value));

// Everything drawn with one kind of part, such as Image.
export const shown = (kind: unknown) =>
  tree.root.findAll(n => (n.type as unknown) === kind);

// Everything written on the open screens, the newest screen last.
export const text = () =>
  tree.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(3).join(''))
    .join('|');

// Lets time pass, so that screens check again. Needs fake timers.
export const wait = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });

// Presses a button of the last alert. Pass the spy on Alert.alert.
export const pressAlert = (alert: {mock: {calls: any[][]}}, label: string) =>
  act(async () => {
    const buttons = alert.mock.calls[alert.mock.calls.length - 1][2];
    await buttons.find((button: any) => button.text === label).onPress?.();
  });

export const allowLocation = (allowed: boolean) => {
  jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(allowed);
  jest
    .spyOn(PermissionsAndroid, 'request')
    .mockResolvedValue((allowed ? 'granted' : 'denied') as PermissionStatus);
  jest.mocked(Geolocation.getCurrentPosition).mockImplementation(done =>
    done({
      coords: {latitude: 12.96, longitude: 77.51},
      timestamp: Date.now(),
    } as any),
  );
};

export const openApp = () =>
  act(async () => {
    tree = renderer.create(<App />);
  });

export const closeApp = () => act(async () => tree.unmount());

// A fresh backend and phone, with nobody logged in.
export const reset = async () => {
  resetBackend();
  resetOffer();
  allowLocation(true);
  await forgetAll();
  await AsyncStorage.clear();
};

// Opens the app with someone logged in, on the side they used last.
export const openLoggedIn = async (
  mode: 'riding' | 'driving' = 'riding',
  change?: (backend: typeof state) => void,
) => {
  await reset();
  change?.(state);
  await AsyncStorage.multiSet([
    ['accessToken', TOKEN],
    ['refreshToken', 'test-refresh'],
    ['user', '{}'],
    ['mode', mode],
  ]);
  await openApp();
};
