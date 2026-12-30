import React, {useMemo, useRef} from 'react';
import {StyleSheet, View} from 'react-native';
import MapView, {Marker, Polyline, PROVIDER_GOOGLE} from 'react-native-maps';

import {decodePolyline, LatLng} from '../utils/polyline';
import Icon from './Icon';
import {colors} from './theme';

// The route of a ride, with its stops and the car.
const RideMap = ({
  polyline,
  stops,
  car,
  bottom,
}: {
  polyline?: string | null;
  stops: LatLng[];
  car?: LatLng;
  // How much of the map the sheet in front of it covers.
  bottom: number;
}) => {
  const map = useRef<MapView>(null);
  const route = useMemo(
    () => (polyline ? decodePolyline(polyline) : []),
    [polyline],
  );
  const fit = () =>
    map.current?.fitToCoordinates([...route, ...stops], {
      edgePadding: {top: 110, right: 50, bottom: 50, left: 50},
      animated: false,
    });
  return (
    <MapView
      ref={map}
      provider={PROVIDER_GOOGLE}
      style={StyleSheet.absoluteFill}
      mapPadding={{top: 0, right: 0, bottom, left: 0}}
      onMapReady={fit}
      toolbarEnabled={false}
      showsCompass={false}
      initialRegion={{...stops[0], latitudeDelta: 0.1, longitudeDelta: 0.1}}>
      {route.length > 0 && (
        <Polyline
          coordinates={route}
          strokeColor={colors.blue}
          strokeWidth={6}
        />
      )}
      {stops.map(({latitude, longitude}, index) => (
        <Marker
          key={`${latitude},${longitude},${index}`}
          coordinate={{latitude, longitude}}
          anchor={{x: 0.5, y: 0.5}}
          tracksViewChanges={false}>
          <View style={[styles.stop, index > 0 && styles.end]} />
        </Marker>
      ))}
      {car && (
        <Marker coordinate={car} anchor={{x: 0.5, y: 0.5}} zIndex={2}>
          <View style={styles.car}>
            <Icon name="rides" color={colors.lime} />
          </View>
        </Marker>
      )}
    </MapView>
  );
};

const styles = StyleSheet.create({
  stop: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 4,
    borderColor: colors.ink,
    backgroundColor: colors.white,
  },
  end: {borderRadius: 4, backgroundColor: colors.orange},
  car: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
});

export default RideMap;
