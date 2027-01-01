import {NativeModules} from 'react-native';
import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';

import {
  allowLocation,
  closeApp,
  openLoggedIn,
  press,
  reset,
} from '../testUtils/app';
import {booking, state} from '../testUtils/backend';

const sharing = {start: jest.fn(), stop: jest.fn()};

beforeEach(async () => {
  await reset();
  sharing.start.mockClear();
  sharing.stop.mockClear();
  NativeModules.TripSharing = sharing;
});
afterEach(async () => {
  await closeApp();
  delete NativeModules.TripSharing;
});

// Opening the app mid-drive lands on the driving screen.
const drive = (status: string, change?: () => void) =>
  openLoggedIn('driving', backend => {
    backend.ride.status = 'IN_PROGRESS';
    backend.received.push(booking('b-1', 'Aditya Rao', status));
    change?.();
  });

describe('sharing the drive in the background', () => {
  it('starts when the driving screen opens', async () => {
    await drive('CHECKED_IN');
    expect(sharing.start).toHaveBeenCalled();
    expect(sharing.stop).not.toHaveBeenCalled();
  });

  it('stops when the driving screen is closed', async () => {
    await drive('CHECKED_IN');
    await press('Back');
    expect(sharing.stop).toHaveBeenCalled();
  });

  it('stops when the ride ends', async () => {
    await drive('CHECKED_IN');
    await press('End ride');
    expect(state.ride.status).toBe('COMPLETED');
    expect(sharing.stop).toHaveBeenCalled();
  });

  it('stops when a ride ends with the screen still underneath', async () => {
    await drive('NO_SHOW');
    // From Home, the trip opens without the driver's home beneath it.
    await press('Back');
    await press('Riding');
    await press('Back to your trip');
    sharing.stop.mockClear();
    await press('End ride');
    expect(sharing.stop).toHaveBeenCalled();
  });

  it('does not start when location is refused', async () => {
    await drive('CHECKED_IN', () => allowLocation(false));
    expect(sharing.start).not.toHaveBeenCalled();
  });
});
