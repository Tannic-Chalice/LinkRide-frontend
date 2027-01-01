import {Image} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import {afterEach, beforeEach, expect, it, jest} from '@jest/globals';
import {act} from 'react-test-renderer';

import {
  closeApp,
  findAll,
  openLoggedIn,
  press,
  reset,
  shown,
  text,
} from '../testUtils/app';
import {booking, called, failures} from '../testUtils/backend';

beforeEach(reset);
afterEach(closeApp);

const picker = jest.mocked(ImagePicker);
const picked = {path: 'file:///tmp/me.jpg', mime: 'image/jpeg'} as any;

// The addresses of the photos on screen.
const photos = () => shown(Image).map(image => image.props.source?.uri);

const openDetails = async () => {
  await press('Me');
  await press('My details');
};

it('shows my initials until I have a photo', async () => {
  await openLoggedIn();
  await press('Me');
  expect(text()).toContain('CH');
  expect(photos()).toEqual([]);
});

it('shows the photo I already have', async () => {
  await openLoggedIn('riding', backend => {
    backend.photos['u-1'] = 'https://files/me.jpg';
  });
  await press('Me');
  expect(photos()).toContain('https://files/me.jpg');
});

it('goes back to initials when a photo will not load', async () => {
  await openLoggedIn('riding', backend => {
    backend.photos['u-1'] = 'https://files/gone.jpg';
  });
  await press('Me');
  // The screen underneath shows it too.
  await act(async () => shown(Image).forEach(image => image.props.onError()));
  expect(photos()).not.toContain('https://files/gone.jpg');
  expect(text()).toContain('CH');
});

it('adds a photo from the gallery, cropped square, and shows it at once', async () => {
  picker.openPicker.mockResolvedValue(picked);
  await openLoggedIn();
  await openDetails();
  await press('Choose from gallery');
  expect(picker.openPicker.mock.calls[0][0]).toMatchObject({
    width: 512,
    height: 512,
    cropping: true,
  });
  expect(called('PUT', '/account/photo')).toHaveLength(1);
  expect(photos()).toContain('https://files/new.jpg');
});

it('takes a photo with the camera and can remove it', async () => {
  picker.openCamera.mockResolvedValue(picked);
  await openLoggedIn();
  await openDetails();
  await press('Take a photo');
  await press('Remove photo');
  expect(called('DELETE', '/account/photo')).toHaveLength(1);
  expect(photos()).toEqual([]);
  expect(findAll('Remove photo', 'onPress')).toHaveLength(0);
});

it('does nothing when the picker is closed', async () => {
  picker.openPicker.mockRejectedValue({code: 'E_PICKER_CANCELLED'});
  await openLoggedIn();
  await openDetails();
  await press('Choose from gallery');
  expect(called('PUT', '/account/photo')).toHaveLength(0);
  expect(text()).not.toContain('Something went wrong');
});

it('says what to do when the camera is not allowed', async () => {
  picker.openCamera.mockRejectedValue({code: 'E_NO_CAMERA_PERMISSION'});
  await openLoggedIn();
  await openDetails();
  await press('Take a photo');
  expect(text()).toContain('Allow the camera for LinkRide');
});

it('says why the server refused a photo', async () => {
  picker.openPicker.mockResolvedValue(picked);
  await openLoggedIn();
  await openDetails();
  failures['PUT /account/photo'] = [503, 'Photos are not available right now'];
  await press('Choose from gallery');
  expect(text()).toContain('Photos are not available right now');
});

it('shows a driver the photo of a rider who asked', async () => {
  await openLoggedIn('driving', backend => {
    backend.received = [booking('b-1', 'Asha Rao', 'PENDING')];
    backend.photos['p-b-1'] = 'https://files/rider.jpg';
  });
  await press('See requests');
  expect(photos()).toContain('https://files/rider.jpg');
});

it('forgets the photos of the person who logs out', async () => {
  await openLoggedIn('riding', backend => {
    backend.photos['u-1'] = 'https://files/me.jpg';
  });
  await press('Me');
  const asked = called('GET', '/users/u-1/photo').length;
  await closeApp();
  await openLoggedIn();
  await press('Me');
  expect(asked).toBeGreaterThan(0);
  expect(photos()).toEqual([]);
});
