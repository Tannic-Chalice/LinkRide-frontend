import React from 'react';
import {Alert} from 'react-native';
import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import renderer, {act} from 'react-test-renderer';

import {getWeeks, toDateKey} from '../src/components/NewTrip/Calendar';
import {DAY_RANGES, RUN_TYPES} from '../src/data/newTrip';
import NewTripDateScreen from '../src/screens/NewTrip/NewTripDateScreen';
import NewTripLocationScreen from '../src/screens/NewTrip/NewTripLocationScreen';
import NewTripPreferencesScreen from '../src/screens/NewTrip/NewTripPreferencesScreen';
import SearchingRidersScreen, {
  STEP_COUNT,
  STEP_MS,
} from '../src/screens/NewTrip/SearchingRidersScreen';
import * as trips from '../src/services/trips';

const metrics = {
  frame: {x: 0, y: 0, width: 375, height: 812},
  insets: {top: 44, bottom: 0, left: 0, right: 0},
};
const navigate = jest.fn();
const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
let tree: renderer.ReactTestRenderer;

const render = (Screen: React.ComponentType<any>, params?: object) =>
  act(async () => {
    tree = renderer.create(
      <SafeAreaProvider initialMetrics={metrics}>
        <Screen navigation={{navigate}} route={{params}} />
      </SafeAreaProvider>,
    );
  });

const find = (label: string, prop: string) =>
  tree.root.findAll(
    n => n.props.accessibilityLabel === label && n.props[prop],
  )[0];
const press = (label: string) =>
  act(async () => find(label, 'onPress').props.onPress());
const type = (label: string, text: string) =>
  act(async () => find(label, 'onChangeText').props.onChangeText(text));

beforeEach(() => {
  jest.useFakeTimers({now: new Date(2026, 0, 10)});
  navigate.mockClear();
  alert.mockClear();
});

afterEach(async () => {
  await act(async () => tree?.unmount());
  jest.useRealTimers();
});

describe('location', () => {
  it('continues with the saved address', async () => {
    await render(NewTripLocationScreen);
    await press('Submit');
    expect(navigate).toHaveBeenCalledWith('NewTripDate', {
      location: 'Hebbal BMTC Bus Stop, Bangalore',
    });
  });

  it('needs both a state and a city when entered by hand', async () => {
    await render(NewTripLocationScreen);
    await type('Pick Your State', 'karn');
    await press('Karnataka');
    await press('Submit');
    expect(alert).toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();

    await type('Pick State Cities', 'Mysuru');
    await press('Submit');
    expect(navigate).toHaveBeenCalledWith('NewTripDate', {
      location: 'Mysuru, Karnataka',
    });
  });
});

describe('date', () => {
  it('requires a choice, then passes the picked dates on', async () => {
    await render(NewTripDateScreen, {location: 'X'});
    await press('Submit');
    expect(alert).toHaveBeenCalled();

    await press('16 Jan 2026');
    await press('14 Jan 2026');
    await press('Submit');
    expect(navigate).toHaveBeenCalledWith('NewTripPreferences', {
      location: 'X',
      dates: ['2026-01-14', '2026-01-16'],
    });
  });

  it('treats Immediately and dates as either/or', async () => {
    await render(NewTripDateScreen, {location: 'X'});
    await press('14 Jan 2026');
    await press('Immediately');
    await press('Submit');
    expect(navigate).toHaveBeenCalledWith('NewTripPreferences', {
      location: 'X',
      dates: 'immediate',
    });
  });

  it('blocks past days and past months', async () => {
    await render(NewTripDateScreen, {location: 'X'});
    expect(find('9 Jan 2026', 'accessibilityState').props.disabled).toBe(true);
    expect(find('10 Jan 2026', 'accessibilityState').props.disabled).toBe(
      false,
    );
    expect(find('Previous month', 'accessibilityState').props.disabled).toBe(
      true,
    );
  });

  it('lays out months correctly', () => {
    // Jan 2026 starts on a Thursday; Aug 2026 needs six weeks.
    expect(getWeeks(2026, 0)[0]).toEqual([null, null, null, null, 1, 2, 3]);
    expect(getWeeks(2026, 7)).toHaveLength(6);
    expect(getWeeks(2028, 1).flat().filter(Boolean)).toHaveLength(29);
    expect(toDateKey(2026, 0, 5)).toBe('2026-01-05');
  });
});

it('passes the filtered preferences to the search', async () => {
  await render(NewTripPreferencesScreen, {location: 'X', dates: 'immediate'});
  await press('Quest');
  await press('90 days');
  await press('Save/ Update');
  expect(navigate).toHaveBeenCalledWith('SearchingRiders', {
    trip: {
      location: 'X',
      dates: 'immediate',
      runTypes: RUN_TYPES.filter(t => t !== 'Quest'),
      dayRanges: DAY_RANGES.filter(d => d !== '90 days'),
    },
  });
});

it('searches, then opens the riders it found', async () => {
  await render(SearchingRidersScreen, {trip: {}});
  const text = () => JSON.stringify(tree.toJSON());
  expect(text()).not.toContain('Wait');

  await act(async () => jest.advanceTimersByTime(STEP_MS * 4));
  expect(text()).toContain('Wait.');

  await act(async () => jest.advanceTimersByTime(STEP_MS * (STEP_COUNT - 4)));
  expect(text()).toContain('3 riders found');
  await press('View Riders');
  expect(navigate).toHaveBeenCalledWith('Jobs');
});

it('returns home when no riders are found', async () => {
  jest.spyOn(trips, 'findRiders').mockResolvedValueOnce([]);
  await render(SearchingRidersScreen, {trip: {}});
  await act(async () => jest.advanceTimersByTime(STEP_MS * STEP_COUNT));
  expect(JSON.stringify(tree.toJSON())).toContain('No riders found yet');
  await press('Back to Home');
  expect(navigate).toHaveBeenCalledWith('Home');
});
