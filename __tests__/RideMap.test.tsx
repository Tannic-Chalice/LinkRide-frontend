import React from 'react';
import {AccessibilityInfo} from 'react-native';
import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import renderer, {act} from 'react-test-renderer';

import RideMap from '../src/ui/RideMap';
import {bearing, corners, segment, snap} from '../src/utils/route';
import {allowLocation} from '../testUtils/app';

const {fitToCoordinates} = jest.requireMock<{fitToCoordinates: jest.Mock}>(
  'react-native-maps',
);

const line = [0, 1, 2, 3, 4].map(step => ({
  latitude: 12.9,
  longitude: 77.5 + step / 100,
}));

describe('the route', () => {
  it('cuts out the stretch between two places', () => {
    expect(segment(line, line[1], line[3])).toEqual(line.slice(1, 4));
    expect(segment(line, line[3], line[1])).toEqual(line.slice(1, 4));
    expect(segment([], line[1], line[3])).toEqual([]);
  });

  it('knows which way is east', () => {
    expect(bearing(line[0], line[1])).toBeCloseTo(90, 0);
    expect(bearing(line[1], line[0])).toBeCloseTo(270, 0);
  });
});

// East along one street, then north up another.
const corner = {latitude: 12.9, longitude: 77.51};
const bend = [
  {latitude: 12.9, longitude: 77.5},
  corner,
  {latitude: 12.91, longitude: 77.51},
];
// Google's compact form of the bend.
const BEND = (() => {
  const pack = (value: number) => {
    let rest = value < 0 ? ~(value << 1) : value << 1;
    let text = '';
    while (rest >= 0x20) {
      text += String.fromCharCode((0x20 | (rest & 0x1f)) + 63);
      rest >>= 5;
    }
    return text + String.fromCharCode(rest + 63);
  };
  let before = [0, 0];
  return bend
    .map(({latitude, longitude}) => {
      const now = [Math.round(latitude * 1e5), Math.round(longitude * 1e5)];
      const text = pack(now[0] - before[0]) + pack(now[1] - before[1]);
      before = now;
      return text;
    })
    .join('');
})();

describe('keeping to the route', () => {
  it('puts a car that is close on the line and leaves a far one alone', () => {
    const close = snap(bend, {latitude: 12.9001, longitude: 77.505}, 30);
    expect(close?.place.latitude).toBeCloseTo(12.9, 5);
    expect(close?.place.longitude).toBeCloseTo(77.505, 5);
    expect(close?.heading).toBeCloseTo(90, 0);
    expect(
      snap(bend, {latitude: 12.902, longitude: 77.505}, 30),
    ).toBeUndefined();
    expect(snap([], corner, 30)).toBeUndefined();
  });

  it('lists the bends passed, in the order they are passed', () => {
    expect(corners(bend, 0, 1)).toEqual([corner]);
    expect(corners(bend, 1, 0)).toEqual([corner]);
    expect(corners(bend, 1, 1)).toEqual([]);
  });
});

describe('the map', () => {
  let tree: renderer.ReactTestRenderer;
  beforeEach(() => {
    allowLocation(true);
    fitToCoordinates.mockClear();
  });
  afterEach(async () => {
    await act(async () => tree.unmount());
    jest.useRealTimers();
  });

  // Google's compact form of a route with three points.
  const POLYLINE = '_p~iF~ps|U_ulLnnqC_mqNvxq`@';
  const stops = [line[0], line[4]];

  const draw = async (props: Partial<React.ComponentProps<typeof RideMap>>) => {
    await act(async () => {
      tree = renderer.create(<RideMap stops={stops} bottom={300} {...props} />);
    });
    const map = tree.root.find(n => n.props.onMapReady !== undefined);
    await act(async () => map.props.onMapReady());
    return map;
  };
  const update = (props: Partial<React.ComponentProps<typeof RideMap>>) =>
    act(async () =>
      tree.update(<RideMap stops={stops} bottom={300} {...props} />),
    );
  const fitted = () => fitToCoordinates.mock.calls.at(-1)?.[0];
  const recentre = () =>
    tree.root.findAll(
      n => n.props.accessibilityLabel === 'Recentre' && !!n.props.onPress,
    );

  it('shows the stops when there is no route', async () => {
    await draw({polyline: ''});
    expect(fitted()).toEqual(stops);
  });

  it('follows the car and the next stop until the map is moved', async () => {
    const map = await draw({car: line[1], next: line[4]});
    expect(fitted()).toEqual([line[1], line[4]]);
    await update({car: line[2], next: line[4]});
    expect(fitted()).toEqual([line[2], line[4]]);

    expect(recentre()).toHaveLength(0);
    await act(async () => map.props.onPanDrag());
    await update({car: line[3], next: line[4]});
    expect(fitted()).toEqual([line[2], line[4]]);

    await act(async () => recentre()[0].props.onPress());
    expect(fitted()).toEqual([line[3], line[4]]);
    expect(recentre()).toHaveLength(0);
  });

  const lines = () =>
    tree.root
      .findAll(n => (n.type as unknown) === 'View' && n.props.strokeColor)
      .map(n => n.props.coordinates.length);

  it('keeps the streets around in view when the car reaches the stop', async () => {
    await draw({car: line[1], next: line[1]});
    const points = fitted() as typeof line;
    const latitudes = points.map(p => p.latitude);
    const longitudes = points.map(p => p.longitude);
    const span = (values: number[]) =>
      Math.max(...values) - Math.min(...values);
    expect(span(latitudes)).toBeGreaterThanOrEqual(0.0029);
    expect(span(longitudes)).toBeGreaterThanOrEqual(0.0029);
  });

  it('draws the whole route once', async () => {
    await draw({polyline: POLYLINE});
    expect(lines()).toEqual([3]);
  });

  it('draws the rider’s own stretch over the faint rest', async () => {
    await draw({
      polyline: POLYLINE,
      own: [
        {latitude: 38.5, longitude: -120.2},
        {latitude: 40.7, longitude: -120.95},
      ],
    });
    expect(lines()).toEqual([3, 2]);
  });

  const marker = () =>
    tree.root.find(
      n => (n.type as unknown) === 'View' && n.props.rotation !== undefined,
    );

  const wait = (ms: number) =>
    act(async () => {
      jest.advanceTimersByTime(ms);
    });

  it('turns the car the way it is going, and keeps that when it stops', async () => {
    jest.useFakeTimers();
    await draw({car: line[1], next: line[4]});
    await update({car: line[2], next: line[4]});
    await wait(1000);
    expect(marker().props.rotation).toBeCloseTo(90, 0);
    expect(marker().props.flat).toBe(true);
    await update({car: {...line[2]}, next: line[4]});
    expect(marker().props.rotation).toBeCloseTo(90, 0);
  });

  it('keeps the car on the route line', async () => {
    await draw({polyline: BEND, car: {latitude: 12.9001, longitude: 77.505}});
    expect(marker().props.coordinate.latitude).toBeCloseTo(12.9, 5);
    expect(marker().props.rotation).toBeCloseTo(90, 0);
  });

  it('goes round a bend, turning a little at a time', async () => {
    jest.useFakeTimers();
    jest
      .mocked(AccessibilityInfo.isReduceMotionEnabled)
      .mockResolvedValueOnce(false);
    await draw({polyline: BEND, car: {latitude: 12.9, longitude: 77.505}});
    await update({polyline: BEND, car: {latitude: 12.905, longitude: 77.51}});
    const seen: {latitude: number; longitude: number}[] = [];
    const turns: number[] = [];
    for (let i = 0; i < 40; i++) {
      await wait(50);
      seen.push(marker().props.coordinate);
      turns.push(marker().props.rotation);
    }
    expect(seen).toContainEqual(corner);
    expect(seen.at(-1)?.latitude).toBeCloseTo(12.905, 5);
    expect(turns.at(-1)).toBeCloseTo(0, 0);
    // Somewhere on the way it pointed between east and north.
    expect(turns.some(turn => turn > 10 && turn < 80)).toBe(true);
  });

  it('finishes the bend when the next position has barely moved', async () => {
    jest.useFakeTimers();
    jest
      .mocked(AccessibilityInfo.isReduceMotionEnabled)
      .mockResolvedValueOnce(false);
    await draw({polyline: BEND, car: {latitude: 12.9, longitude: 77.505}});
    await update({polyline: BEND, car: {latitude: 12.905, longitude: 77.51}});
    await wait(100);
    await update({polyline: BEND, car: {latitude: 12.90501, longitude: 77.51}});
    await wait(2000);
    expect(marker().props.coordinate.latitude).toBeCloseTo(12.905, 4);
  });

  const cars = () =>
    tree.root.findAll(
      n => (n.type as unknown) === 'View' && n.props.rotation !== undefined,
    );

  it('leaves your own car to Google’s blue dot', async () => {
    await draw({car: line[1], next: line[4], mine: true});
    expect(cars()).toHaveLength(0);
    expect(fitted()).toEqual([line[1], line[4]]);
  });

  it('shows where you are when you have allowed it', async () => {
    const map = await draw({});
    expect(map.props.showsUserLocation).toBe(true);
  });
});
