import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Marker} from 'react-native-maps';

import {metersBetween} from '../services/location';
import {LatLng} from '../utils/polyline';
import {bearing} from '../utils/route';
import {isStill} from './motion';
import {colors} from './theme';

// A glide lasts as long as the gap since the last position, within reason.
const SHORTEST_MS = 1000;
const LONGEST_MS = 10000;
// Less than this is the phone's guess wandering, not the car turning.
const MOVED_METERS = 5;

// The car on the map. It glides from one real position to the next, pointing the
// way it went, and never moves unless a new one arrives.
const CarMarker = ({car}: {car: LatLng}) => {
  const marker = useRef<InstanceType<typeof Marker>>(null);
  const [shown, setShown] = useState(car);
  const [heading, setHeading] = useState(0);
  const last = useRef({place: car, at: Date.now()});
  const {latitude, longitude} = car;
  useEffect(() => {
    let gone = false;
    const next = {latitude, longitude};
    const gap = Date.now() - last.current.at;
    last.current.at = Date.now();
    if (metersBetween(last.current.place, next) >= MOVED_METERS) {
      setHeading(bearing(last.current.place, next));
      last.current.place = next;
    }
    isStill().then(still => {
      if (gone) {
        return;
      }
      // Only Android can glide. Elsewhere it is simply moved.
      if (!still && marker.current?.animateMarkerToCoordinate) {
        marker.current.animateMarkerToCoordinate(
          next,
          Math.min(Math.max(gap, SHORTEST_MS), LONGEST_MS),
        );
      } else {
        setShown(next);
      }
    });
    return () => {
      gone = true;
    };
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
        <View style={styles.pointer} />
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
  // A triangle pointing north before the marker is turned.
  pointer: {
    marginBottom: 3,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 22,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.lime,
  },
});

export default CarMarker;
