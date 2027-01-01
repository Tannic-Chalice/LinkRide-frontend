import {metersBetween} from '../services/location';
import {LatLng} from './polyline';

const nearest = (route: LatLng[], place: LatLng) =>
  route.reduce(
    (best, point, index) =>
      metersBetween(point, place) < metersBetween(route[best], place)
        ? index
        : best,
    0,
  );

// The stretch of a route between the points nearest to two places.
export const segment = (
  route: LatLng[],
  from: LatLng,
  to: LatLng,
): LatLng[] => {
  if (!route.length) {
    return [];
  }
  const [start, end] = [nearest(route, from), nearest(route, to)].sort(
    (a, b) => a - b,
  );
  return route.slice(start, end + 1);
};

const radians = (degrees: number) => (degrees * Math.PI) / 180;

// Which way to head from one place to another, in degrees clockwise from north.
export const bearing = (from: LatLng, to: LatLng): number => {
  const a = radians(from.latitude);
  const b = radians(to.latitude);
  const turn = radians(to.longitude - from.longitude);
  const degrees =
    (Math.atan2(
      Math.sin(turn) * Math.cos(b),
      Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(turn),
    ) *
      180) /
    Math.PI;
  return (degrees + 360) % 360;
};
