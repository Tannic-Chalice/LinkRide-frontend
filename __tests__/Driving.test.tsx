import {Linking, NativeModules} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';

import {
  allowLocation,
  closeApp,
  findAll,
  openLoggedIn,
  press,
  reset,
  shown,
  text,
} from '../testUtils/app';
import RideMap from '../src/ui/RideMap';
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

  it('leaves no driving screen to go back to after the ride', async () => {
    await drive('NO_SHOW');
    // From Home, the trip opens without the driver's home beneath it.
    await press('Back');
    await press('Riding');
    await press('Back to your trip');
    sharing.stop.mockClear();
    await press('End ride');
    expect(sharing.stop).toHaveBeenCalled();
    expect(findAll('End ride', 'onPress')).toHaveLength(0);
  });

  it('does not start when location is refused', async () => {
    await drive('CHECKED_IN', () => allowLocation(false));
    expect(sharing.start).not.toHaveBeenCalled();
  });
});

describe('the driver’s map', () => {
  let open: jest.SpiedFunction<typeof Linking.openURL>;
  beforeEach(() => {
    open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  });
  afterEach(() => open.mockRestore());

  const stops = () => shown(RideMap).at(-1)!.props.stops;
  const at = (latitude: number, longitude: number) => ({latitude, longitude});

  // `server` runs once the fake backend is in place.
  const withRiders = (server?: () => void) =>
    drive('ACCEPTED', () => {
      server?.();
      const aboard = booking('b-2', 'Meera N', 'CHECKED_IN');
      aboard.dropLat = 12.91;
      aboard.dropLng = 77.48;
      state.received.push(aboard);
    });

  it('shows each waiting pickup, each drop aboard and the destination', async () => {
    await withRiders();
    const [waiting] = state.received;
    expect(stops()).toEqual([
      at(waiting.pickupLat, waiting.pickupLng),
      at(12.91, 77.48),
      state.ride.destination,
    ]);
  });

  it('can still mark a no-show when a drop comes first', async () => {
    const sooner = (minutes: number) =>
      new Date(Date.now() + minutes * 60000).toISOString();
    jest.mocked(Geolocation.watchPosition).mockImplementationOnce(moved => {
      moved({coords: at(12.95, 77.5), timestamp: Date.now()} as any);
      return 1;
    });
    await withRiders(() => {
      const answer = global.fetch;
      global.fetch = jest.fn(async (url: any, options: any) => {
        if (String(url).endsWith('/rides/ride-1/location')) {
          const passengerEtas = [
            {bookingId: 'b-2', stop: 'DROPOFF', eta: sooner(2)},
            {bookingId: 'b-1', stop: 'PICKUP', eta: sooner(9)},
          ];
          return {
            ok: true,
            status: 200,
            text: async () => JSON.stringify({passengerEtas}),
          };
        }
        return answer(url, options);
      }) as unknown as typeof fetch;
    });
    expect(text()).toContain('Next drop');
    expect(text()).toContain('Aditya not there? Mark no-show');
  });

  it('opens navigation to the next stop', async () => {
    await withRiders();
    const [waiting] = state.received;
    await press('Navigate');
    expect(open).toHaveBeenCalledWith(
      `google.navigation:q=${waiting.pickupLat},${waiting.pickupLng}`,
    );
  });

  it('falls back to the website without the Maps app', async () => {
    open.mockRejectedValueOnce(new Error('No app'));
    await drive('NO_SHOW');
    const {latitude, longitude} = state.ride.destination;
    await press('Navigate');
    expect(open).toHaveBeenLastCalledWith(
      `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`,
    );
  });
});
