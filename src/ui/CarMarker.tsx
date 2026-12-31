import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Marker} from 'react-native-maps';

import {LatLng} from '../utils/polyline';
import Icon from './Icon';
import {isStill} from './motion';
import {colors} from './theme';

// Shorter than the time between two positions, so it arrives before the next.
const GLIDE_MS = 1500;

// The car on the map. It glides from one real position to the next, and never
// moves unless a new one arrives.
const CarMarker = ({car}: {car: LatLng}) => {
  const marker = useRef<InstanceType<typeof Marker>>(null);
  const [shown, setShown] = useState(car);
  const {latitude, longitude} = car;
  useEffect(() => {
    let gone = false;
    isStill().then(still => {
      if (gone) {
        return;
      }
      const next = {latitude, longitude};
      // Only Android can glide. Elsewhere it is simply moved.
      if (!still && marker.current?.animateMarkerToCoordinate) {
        marker.current.animateMarkerToCoordinate(next, GLIDE_MS);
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
      zIndex={2}>
      <View style={styles.car}>
        <Icon name="rides" color={colors.lime} />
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
});

export default CarMarker;
