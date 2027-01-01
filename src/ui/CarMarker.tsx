import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Marker} from 'react-native-maps';

import {metersBetween} from '../services/location';
import {LatLng} from '../utils/polyline';
import {bearing, corners, OnRoute, snap} from '../utils/route';
import {isStill} from './motion';
import {colors} from './theme';

// A glide lasts as long as the gap since the last position, within reason.
const SHORTEST_MS = 1000;
const LONGEST_MS = 10000;
// Less than this is the phone's guess wandering, not the car turning.
const MOVED_METERS = 5;
// Further from the route than this, the car is on another road.
const ON_ROUTE_METERS = 30;
const TURN_STEPS = 6;
const TURN_STEP_MS = 50;

// The car on the map. It glides from one real position to the next, along the
// route when it is on it, and never moves unless a new one arrives.
const CarMarker = ({car, route}: {car: LatLng; route: LatLng[]}) => {
  const marker = useRef<InstanceType<typeof Marker>>(null);
  const [first] = useState(() => snap(route, car, ON_ROUTE_METERS));
  const [shown, setShown] = useState<LatLng>(first?.place ?? car);
  const [heading, setHeading] = useState(first?.heading ?? 0);
  const facing = useRef(heading);
  const turning = useRef<ReturnType<typeof setInterval>>();
  const last = useRef<{place: LatLng; on?: OnRoute; at: number}>({
    place: shown,
    on: first,
    at: Date.now(),
  });
  const {latitude, longitude} = car;

  // Turns the short way round, a little at a time.
  const turnTo = (to: number) => {
    clearInterval(turning.current);
    const from = facing.current;
    const change = ((to - from + 540) % 360) - 180;
    let step = 0;
    turning.current = setInterval(() => {
      step += 1;
      facing.current = (from + (change * step) / TURN_STEPS + 360) % 360;
      setHeading(facing.current);
      if (step === TURN_STEPS) {
        clearInterval(turning.current);
      }
    }, TURN_STEP_MS);
  };
  // The drive in hand. Only a real move replaces it, so a wobble cannot cut it
  // off part of the way.
  const stop = useRef(() => {});
  useEffect(
    () => () => {
      stop.current();
      clearInterval(turning.current);
    },
    [],
  );

  // The route can arrive after the car does.
  useEffect(() => {
    const on = snap(route, last.current.place, ON_ROUTE_METERS);
    if (on && !last.current.on) {
      last.current = {...last.current, place: on.place, on};
      setShown(on.place);
      turnTo(on.heading);
    }
    // Only a new route matters here.
  }, [route]);

  useEffect(() => {
    const on = snap(route, {latitude, longitude}, ON_ROUTE_METERS);
    const next = on?.place ?? {latitude, longitude};
    const before = last.current;
    const gap = Date.now() - before.at;
    if (metersBetween(before.place, next) < MOVED_METERS) {
      before.at = Date.now();
      return;
    }
    last.current = {place: next, on, at: Date.now()};
    stop.current();
    let gone = false;
    let timer: ReturnType<typeof setTimeout>;
    stop.current = () => {
      gone = true;
      clearTimeout(timer);
    };
    // Round the bends between, not across them.
    const bends =
      on && before.on ? corners(route, before.on.index, on.index) : [];
    const legs = [...bends, next]
      .map((to, index, all) => {
        const from = index ? all[index - 1] : before.place;
        return {from, to, length: metersBetween(from, to)};
      })
      .filter(({length}) => length > 0);
    const whole = legs.reduce((sum, {length}) => sum + length, 0);
    const time = Math.min(Math.max(gap, SHORTEST_MS), LONGEST_MS);
    const drive = (index: number) => {
      const {from, to, length} = legs[index];
      const ms = (time * length) / whole;
      turnTo(bearing(from, to));
      // Only Android can glide. Elsewhere it is simply moved.
      if (marker.current?.animateMarkerToCoordinate) {
        marker.current.animateMarkerToCoordinate(to, ms);
      } else {
        setShown(to);
      }
      if (index + 1 < legs.length) {
        timer = setTimeout(() => drive(index + 1), ms);
      }
    };
    isStill().then(still => {
      if (gone) {
        return;
      }
      if (still) {
        facing.current = bearing(legs[legs.length - 1].from, next);
        setHeading(facing.current);
        setShown(next);
      } else {
        drive(0);
      }
    });
    // Only a new position moves the car.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latitude, longitude]);
  return (
    <Marker
      ref={marker}
      coordinate={shown}
      anchor={{x: 0.5, y: 0.5}}
      flat
      rotation={heading}
      zIndex={2}>
      <View style={styles.car}>
        <View>
          <View style={styles.pointer} />
          <View style={styles.notch} />
        </View>
      </View>
    </Marker>
  );
};

const styles = StyleSheet.create({
  car: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  // An arrow pointing north before the marker is turned. It is long and notched
  // so that no angle of it can be mistaken for the front.
  pointer: {
    marginBottom: 3,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 26,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.lime,
  },
  notch: {
    position: 'absolute',
    bottom: 3,
    alignSelf: 'center',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.ink,
  },
});

export default CarMarker;
