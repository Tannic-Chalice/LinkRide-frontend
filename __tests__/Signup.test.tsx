/**
 * @format
 */
import 'react-native';
import {afterEach, expect, it, jest} from '@jest/globals';

import {signupAPI} from '../src/services/api';

jest.mock('../src/services/storage', () => ({saveAuthData: jest.fn()}));

const fetchMock = jest.fn(async () => ({
  ok: true,
  status: 200,
  text: async () => '{"user":{}}',
}));
(globalThis as any).fetch = fetchMock;

afterEach(() => {
  fetchMock.mockClear();
});

const sentBody = () => JSON.parse((fetchMock.mock.calls[0] as any)[1].body);

it('sends the terms version the backend requires', async () => {
  await signupAPI('Asha', '9876543210', 'a@college.edu', 'secret12', 'secret12');

  expect(sentBody().acceptedTermsVersion).toBe('1');
});
