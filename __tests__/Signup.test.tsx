/**
 * @format
 */
import 'react-native';
import React from 'react';
import {Alert, Text, TextInput, TouchableOpacity} from 'react-native';
import {afterEach, expect, it, jest} from '@jest/globals';
import renderer, {act} from 'react-test-renderer';

import SignupScreen from '../src/screens/SignupScreen';
import {signupAPI} from '../src/services/api';

jest.mock('../src/services/storage', () => ({saveAuthData: jest.fn()}));

const fetchMock = jest.fn(async () => ({ok: true, json: async () => ({})}));
(globalThis as any).fetch = fetchMock;

afterEach(() => {
  fetchMock.mockClear();
});

const sentBody = () => JSON.parse((fetchMock.mock.calls[0] as any)[1].body);

const filledScreen = () => {
  let screen!: renderer.ReactTestRenderer;
  act(() => {
    screen = renderer.create(<SignupScreen navigation={{}} />);
  });
  const values = ['Asha', '9876543210', 'a@college.edu', 'secret12', 'secret12'];
  screen.root.findAllByType(TextInput).forEach((input, i) => {
    act(() => input.props.onChangeText(values[i]));
  });
  return screen;
};

const press = async (screen: renderer.ReactTestRenderer, label: RegExp) => {
  const button = screen.root
    .findAllByType(TouchableOpacity)
    .find(b => b.findAllByType(Text).some(t => label.test(String(t.props.children))));
  await act(async () => button!.props.onPress());
};

it('sends the terms version the backend requires', async () => {
  await signupAPI('Asha', '9876543210', 'a@college.edu', 'secret12', 'secret12');

  expect(sentBody().acceptedTermsVersion).toBe('1');
});

it('does not sign up until the terms are accepted', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const screen = filledScreen();

  await press(screen, /Sign Up/);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(alert).toHaveBeenCalled();

  await press(screen, /I accept/);
  await press(screen, /Sign Up/);
  expect(fetchMock).toHaveBeenCalledTimes(1);
}, 60000);
