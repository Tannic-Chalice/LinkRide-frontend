import {Linking} from 'react-native';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';

import {closeApp, openLoggedIn, press, reset, text} from '../testUtils/app';

jest.mock('../src/version', () => ({BUILD: 5}));

const APK = 'https://example.com/LinkRide-1.0.6.apk';

// GitHub answers for its own address; everything else stays with the backend.
const release = (tag: string) => () => {
  const backend = global.fetch;
  global.fetch = jest.fn(async (url: any, options: any) =>
    String(url).startsWith('https://api.github.com/')
      ? ({
          ok: true,
          json: async () => ({
            tag_name: tag,
            assets: [{name: 'LinkRide.apk', browser_download_url: APK}],
          }),
        } as Response)
      : backend(url, options),
  ) as unknown as typeof fetch;
};

beforeEach(reset);
afterEach(async () => {
  await closeApp();
  jest.restoreAllMocks();
});

it('offers a newer release and opens its APK', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await openLoggedIn('riding', release('v1.0.6'));
  expect(text()).toContain('Version 1.0.6');
  await press('Download update');
  expect(open).toHaveBeenCalledWith(APK);
});

it('stays quiet when the app is up to date', async () => {
  await openLoggedIn('riding', release('v1.0.5'));
  expect(text()).not.toContain('Download update');
});
