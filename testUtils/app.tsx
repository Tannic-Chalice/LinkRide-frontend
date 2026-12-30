import React from 'react';
import renderer, {act} from 'react-test-renderer';

import App from '../App';

let tree: renderer.ReactTestRenderer;

// The newest screen is last, so later matches win.
export const findAll = (label: string, prop: string) =>
  tree.root.findAll(
    n => n.props.accessibilityLabel === label && n.props[prop] !== undefined,
  );

export const find = (label: string, prop: string) => {
  const matches = findAll(label, prop);
  if (!matches.length) {
    throw new Error(`Nothing labelled "${label}"`);
  }
  return matches[matches.length - 1];
};

export const press = (label: string) =>
  act(async () => find(label, 'onPress').props.onPress());

export const type = (label: string, value: string) =>
  act(async () => find(label, 'onChangeText').props.onChangeText(value));

export const text = () =>
  tree.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(3).join(''))
    .join('|');

export const openApp = () =>
  act(async () => {
    tree = renderer.create(<App />);
  });

export const closeApp = () => act(async () => tree.unmount());

// Opens the app and signs in with a sample number.
export const signIn = async () => {
  await openApp();
  await press('Continue');
  await press('Continue');
  await type('Phone number', '9876543210');
  await press('Sign In');
  await press('Next');
  await type('OTP code', '1234');
  await press('NEXT');
  await press('Skip for now');
};
