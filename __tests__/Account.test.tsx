import {afterEach, beforeEach, expect, it} from '@jest/globals';

import {closeApp, openLoggedIn, press, reset, text} from '../testUtils/app';
import {called} from '../testUtils/backend';

beforeEach(reset);
afterEach(closeApp);

const openMe = async () => {
  await openLoggedIn();
  await press('Me');
};

it('opens notification settings from Me', async () => {
  await openMe();
  await press('Notification settings');
  expect(called('GET', '/notifications/preferences')).toHaveLength(1);
});

it('opens the terms from Me and comes back', async () => {
  await openMe();
  await press('Terms and privacy');
  expect(text()).toContain('LinkRide does not provide transport.');
  await press('Back');
  expect(text()).not.toContain('LinkRide does not provide transport.');
});
