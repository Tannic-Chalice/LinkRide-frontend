import {PermissionsAndroid} from 'react-native';
import Geolocation from '@react-native-community/geolocation';

export type Position = {latitude: number; longitude: number; time: Date};

const FINE = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;

export const hasLocationPermission = () => PermissionsAndroid.check(FINE);

export const askForLocation = async () =>
  (await PermissionsAndroid.request(FINE)) ===
  PermissionsAndroid.RESULTS.GRANTED;

const toPosition = ({
  coords,
  timestamp,
}: {
  coords: {latitude: number; longitude: number};
  timestamp: number;
}): Position => ({
  latitude: coords.latitude,
  longitude: coords.longitude,
  time: new Date(timestamp),
});

// Where the phone is, or undefined when that is not allowed or not known.
export const getPosition = async (): Promise<Position | undefined> => {
  if (!(await hasLocationPermission())) {
    return undefined;
  }
  return new Promise(resolve =>
    Geolocation.getCurrentPosition(
      position => resolve(toPosition(position)),
      () => resolve(undefined),
      {enableHighAccuracy: true, timeout: 8000, maximumAge: 60000},
    ),
  );
};

// Android does not say when location is switched off, so ask after this long
// without a position.
const SILENCE_MS = 15000;

// Reports every move until the returned function is called.
export const watchPosition = (
  onMove: (position: Position) => void,
  // The phone's location is switched off, or the app may not use it.
  onOff: () => void,
) => {
  let last = Date.now();
  const moved = (position: Parameters<typeof toPosition>[0]) => {
    last = Date.now();
    onMove(toPosition(position));
  };
  const failed = (error: {code: number; TIMEOUT: number}) => {
    if (error.code !== error.TIMEOUT) {
      onOff();
    }
  };
  let stopped = false;
  const timer = setInterval(() => {
    if (Date.now() - last > SILENCE_MS) {
      Geolocation.getCurrentPosition(
        position => !stopped && moved(position),
        error => !stopped && failed(error),
        {enableHighAccuracy: true, timeout: 8000, maximumAge: 0},
      );
    }
  }, 10000);
  const id = Geolocation.watchPosition(moved, failed, {
    enableHighAccuracy: true,
    distanceFilter: 0,
    interval: 5000,
    fastestInterval: 3000,
  });
  return () => {
    stopped = true;
    clearInterval(timer);
    Geolocation.clearWatch(id);
  };
};

const radians = (degrees: number) => (degrees * Math.PI) / 180;

type LatLng = {latitude: number; longitude: number};

export const metersBetween = (a: LatLng, b: LatLng) => {
  const h =
    Math.sin(radians(b.latitude - a.latitude) / 2) ** 2 +
    Math.cos(radians(a.latitude)) *
      Math.cos(radians(b.latitude)) *
      Math.sin(radians(b.longitude - a.longitude) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
};
