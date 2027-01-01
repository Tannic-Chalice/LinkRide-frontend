import React, {useEffect, useMemo, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import MapView, {Marker, Polyline, PROVIDER_GOOGLE} from 'react-native-maps';

import {hasLocationPermission} from '../services/location';
import {decodePolyline, LatLng} from '../utils/polyline';
import {segment} from '../utils/route';
import {Button} from './Button';
import CarMarker from './CarMarker';
import {mapStyle} from './mapStyle';
import {colors} from './theme';

// Roughly 300 metres. Any tighter and the map shows a blank patch of road.
const MIN_SPAN = 0.003;

// Points to fit on screen, widened when they are all in one spot.
const roomy = (points: LatLng[]): LatLng[] => {
  const latitudes = points.map(({latitude}) => latitude);
  const longitudes = points.map(({longitude}) => longitude);
  const [south, north] = [Math.min(...latitudes), Math.max(...latitudes)];
  const [west, east] = [Math.min(...longitudes), Math.max(...longitudes)];
  if (north - south >= MIN_SPAN || east - west >= MIN_SPAN) {
    return points;
  }
  const latitude = (south + north) / 2;
  const longitude = (west + east) / 2;
  return [
    ...points,
    {latitude: latitude - MIN_SPAN / 2, longitude: longitude - MIN_SPAN / 2},
    {latitude: latitude + MIN_SPAN / 2, longitude: longitude + MIN_SPAN / 2},
  ];
};

// The route of a ride, with its stops and the car.
const RideMap = ({
  polyline,
  stops,
  car,
  mine,
  next,
  own,
  bottom,
}: {
  polyline?: string | null;
  stops: LatLng[];
  car?: LatLng;
  // The car is this phone, which Google's blue dot already shows.
  mine?: boolean;
  // Where the car is heading now. With a car, the camera keeps both in view.
  next?: LatLng;
  // Where this rider gets in and out. The rest of the route is drawn faintly.
  own?: [LatLng, LatLng];
  // How much of the map the sheet in front of it covers.
  bottom: number;
}) => {
  const map = useRef<MapView>(null);
  const route = useMemo(
    () => (polyline ? decodePolyline(polyline) : []),
    [polyline],
  );
  const solid = own ? segment(route, ...own) : route;
  const [ready, setReady] = useState(false);
  // Moved by hand, so leave the camera where it is.
  const [panned, setPanned] = useState(false);
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    hasLocationPermission().then(setAllowed);
  }, []);

  const view = car && next ? [car, next] : [...route, ...stops];
  const where = view
    .map(({latitude, longitude}) => `${latitude},${longitude}`)
    .join('|');
  useEffect(() => {
    if (ready && !panned) {
      map.current?.fitToCoordinates(roomy(view), {
        edgePadding: {top: 110, right: 50, bottom: 50, left: 50},
        animated: !!car,
      });
    }
    // Only when what should be in view changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [where, ready, panned]);

  const drawn = (
    <MapView
      ref={map}
      provider={PROVIDER_GOOGLE}
      style={StyleSheet.absoluteFill}
      mapPadding={{top: 0, right: 0, bottom, left: 0}}
      onMapReady={() => setReady(true)}
      onPanDrag={() => setPanned(true)}
      // Zooming by hand counts too.
      onRegionChangeComplete={(_, details) => {
        if (details?.isGesture) {
          setPanned(true);
        }
      }}
      customMapStyle={mapStyle}
      showsUserLocation={allowed}
      showsMyLocationButton={false}
      toolbarEnabled={false}
      showsCompass={false}
      initialRegion={{...stops[0], latitudeDelta: 0.1, longitudeDelta: 0.1}}>
      {own && route.length > 0 && (
        <Polyline coordinates={route} strokeColor={FAINT} strokeWidth={6} />
      )}
      {solid.length > 0 && (
        <Polyline
          coordinates={solid}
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
          {/* The square is where the drive ends. */}
          <View
            style={[
              styles.stop,
              index > 0 && index === stops.length - 1 && styles.end,
            ]}
          />
        </Marker>
      ))}
      {car && !(mine && allowed) && <CarMarker car={car} route={route} />}
    </MapView>
  );

  return (
    <>
      {drawn}
      {panned && (
        <Button
          label="Recentre"
          height={44}
          color={colors.white}
          textColor={colors.ink}
          style={[styles.recentre, {bottom: bottom + 48}]}
          onPress={() => setPanned(false)}
        />
      )}
    </>
  );
};

const FAINT = 'rgba(36, 49, 245, 0.25)';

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
  recentre: {position: 'absolute', right: 20, paddingHorizontal: 20},
});

export default RideMap;
