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

export type OnRoute = {
  place: LatLng;
  // The stretch it is on: from this point of the route to the one after.
  index: number;
  heading: number;
};

// The nearest spot on the route, unless the route is further off than 'within'
// meters, as it is when the driver takes another road.
export const snap = (
  route: LatLng[],
  place: LatLng,
  within: number,
): OnRoute | undefined => {
  let best: OnRoute | undefined;
  let closest = within;
  // A degree of longitude is shorter than one of latitude.
  const narrow = Math.cos(radians(place.latitude));
  for (let index = 0; index + 1 < route.length; index++) {
    const [a, b] = [route[index], route[index + 1]];
    const x = (b.longitude - a.longitude) * narrow;
    const y = b.latitude - a.latitude;
    const length = x * x + y * y;
    const along = length
      ? ((place.longitude - a.longitude) * narrow * x +
          (place.latitude - a.latitude) * y) /
        length
      : 0;
    const share = Math.min(1, Math.max(0, along));
    const spot = {
      latitude: a.latitude + share * y,
      longitude: a.longitude + share * (b.longitude - a.longitude),
    };
    const away = metersBetween(spot, place);
    if (away <= closest) {
      closest = away;
      best = {place: spot, index, heading: bearing(a, b)};
    }
  }
  return best;
};

// The points of the route passed in going from one stretch to another.
export const corners = (route: LatLng[], from: number, to: number) =>
  from <= to
    ? route.slice(from + 1, to + 1)
    : route.slice(to + 1, from + 1).reverse();
