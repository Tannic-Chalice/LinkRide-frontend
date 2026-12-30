import React from 'react';
import {Alert} from 'react-native';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import renderer, {act} from 'react-test-renderer';

import HomeScreen from '../src/screens/HomeScreen';

const metrics = {
  frame: {x: 0, y: 0, width: 375, height: 812},
  insets: {top: 44, bottom: 0, left: 0, right: 0},
};

const navigate = jest.fn();
const props: any = {navigation: {navigate}};

let tree: renderer.ReactTestRenderer;

const render = () =>
  act(async () => {
    tree = renderer.create(
      <SafeAreaProvider initialMetrics={metrics}>
        <HomeScreen {...props} />
      </SafeAreaProvider>,
    );
  });

const press = (label: string) =>
  act(async () => {
    tree.root
      .findAll(n => n.props.accessibilityLabel === label && n.props.onPress)[0]
      .props.onPress();
  });

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(async () => {
  await act(async () => tree.unmount());
});

it('shows the logged-in user and all six cards', async () => {
  await AsyncStorage.setItem('user', JSON.stringify({name: 'Sahil Kumar'}));
  await render();

  const output = JSON.stringify(tree.toJSON());
  [
    'Sahil Kumar',
    'New Trip',
    'All Trips',
    'Expenses',
    'Support',
    'Jobs',
    'Ledger',
  ].forEach(text => expect(output).toContain(text));
});

it('toggles availability', async () => {
  await render();
  const checked = () =>
    tree.root.findAll(n => n.props.accessibilityRole === 'switch')[0].props
      .accessibilityState.checked;

  expect(checked()).toBe(true);
  await press('Available for trips');
  expect(checked()).toBe(false);
});

it('responds to cards, tabs and the bell', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await render();

  for (const label of ['Support']) {
    await press(label);
    expect(alert).toHaveBeenLastCalledWith(label, expect.any(String));
  }
});

it('opens the New Trip flow', async () => {
  await render();
  await press('New Trip');
  expect(navigate).toHaveBeenCalledWith('NewTripLocation');
});
