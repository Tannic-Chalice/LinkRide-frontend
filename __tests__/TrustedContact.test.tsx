import {Alert} from 'react-native';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';

import {
  closeApp,
  find,
  findAll,
  openLoggedIn,
  press,
  pressAlert,
  reset,
  text,
  type,
} from '../testUtils/app';
import {called, failures, state} from '../testUtils/backend';

beforeEach(reset);
afterEach(closeApp);

const asha = {name: 'Asha', phone: '+91 98450 00000'};

// Opening the app resets the fake backend, so failures are set after it.
const openContact = async ({
  saved,
  failure,
}: {
  saved?: typeof asha;
  failure?: [string, number, string];
} = {}) => {
  await openLoggedIn('riding', backend => {
    backend.contact = saved ?? null;
  });
  await press('Me');
  if (failure) {
    const [method, status, message] = failure;
    failures[`${method} /safety/trusted-contact`] = [status, message];
  }
  await press('Trusted contact');
};

const fill = async (name: string, phone: string) => {
  await type('Name', name);
  await type('Phone', phone);
  await press('Save');
};

it('saves a new contact, trimmed', async () => {
  await openContact();
  await fill(' Asha ', ' +91 98450 00000 ');
  expect(called('PUT', '/safety/trusted-contact')[0].body).toEqual(asha);
});

it('shows the saved contact and removes it only after asking', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await openContact({saved: asha});
  expect(find('Name', 'onChangeText').props.value).toBe('Asha');
  await press('Remove contact');
  expect(called('DELETE', '/safety/trusted-contact')).toHaveLength(0);
  await pressAlert(alert, 'Remove');
  expect(state.contact).toBeNull();
});

it.each([
  ['', '+919845000000', 'Enter their name.'],
  ['Asha', '12ab', 'Enter a phone number.'],
])('refuses name %j with phone %j', async (name, phone, message) => {
  await openContact();
  await fill(name, phone);
  expect(text()).toContain(message);
  expect(called('PUT', '/safety/trusted-contact')).toHaveLength(0);
});

it('shows an error and no form when loading fails', async () => {
  await openContact({failure: ['GET', 500, 'Broken']});
  expect(text()).toContain('That broke');
  expect(findAll('Name', 'onChangeText')).toHaveLength(0);
});

it('keeps what was typed when saving fails', async () => {
  await openContact({failure: ['PUT', 0, '']});
  await fill('Asha', '+919845000000');
  expect(text()).toContain('Could not reach the server.');
  expect(find('Name', 'onChangeText').props.value).toBe('Asha');
});

it('does not let the terms suggest the trusted contact is alerted', async () => {
  await openLoggedIn();
  await press('Me');
  await press('Terms and privacy');
  expect(text()).toContain('not your trusted contact');
});

it('says deleting the account removes the trusted contact', async () => {
  await openLoggedIn();
  await press('Me');
  await press('Delete account');
  expect(text()).toContain('your trusted contact');
});
