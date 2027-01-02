import React, {useEffect} from 'react';
import {Linking, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getTracking} from '../../services/rides';
import {describeVehicle} from '../../services/vehicles';
import Avatar from '../../ui/Avatar';
import CarPicture from '../../ui/CarPicture';
import {Button, Pill, RoundButton} from '../../ui/Button';
import MapScreen from '../../ui/MapScreen';
import Message, {Loading, Problem} from '../../ui/Message';
import RollingTitle from '../../ui/RollingTitle';
import {Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useBooking} from '../../ui/useBooking';
import {useLoad} from '../../ui/useLoad';
import {clock, day, first, minutesUntil} from '../../utils/words';

// Bookings whose driver has already been announced as here.
const announced = new Set<string>();

const OnTheWayScreen = ({navigation, route}: ScreenProps<'OnTheWay'>) => {
  const {bookingId} = route.params;
  const {data, error, retry} = useBooking(bookingId, ['ACCEPTED']);
  const rideId = data?.ride.status === 'IN_PROGRESS' && data.rideId;
  const {data: tracking, reload} = useLoad(
    async () => (rideId ? await getTracking(rideId) : undefined),
    5000,
  );
  useEffect(() => {
    reload();
  }, [rideId, reload]);

  const pickup = tracking?.passengerEtas.find(
    eta => eta.bookingId === bookingId && eta.stop === 'PICKUP',
  );
  const here = pickup?.arrivalState === 'ARRIVED';
  useEffect(() => {
    if (here && !announced.has(bookingId)) {
      announced.add(bookingId);
      navigation.navigate('DriverArrived', {bookingId});
    }
  }, [here, bookingId, navigation]);

  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const {ride} = data;
  const driver = first(ride.driverName);
  const place = data.pickupLabel ?? ride.pickupName;
  const from = {latitude: data.pickupLat, longitude: data.pickupLng};
  const to = {latitude: data.dropLat, longitude: data.dropLng};
  return (
    <MapScreen
      color={colors.ink}
      top={398}
      back
      tab="Trips"
      polyline={ride.routePolyline}
      stops={[from, to]}
      own={[from, to]}
      next={from}
      car={
        tracking && {
          latitude: tracking.lastLatitude,
          longitude: tracking.lastLongitude,
        }
      }
      right={
        <Pill
          label="Cancel ride"
          onPress={() =>
            navigation.navigate('CancelBooking', {bookingId, driver})
          }
        />
      }>
      <Txt size={17} color={colors.white}>
        {pickup
          ? `${driver} is`
          : rideId
          ? `${driver} has set off`
          : `${driver} leaves ${day(data.pickupTime)}`}
      </Txt>
      <RollingTitle
        value={
          here
            ? 'here'
            : pickup
            ? `${minutesUntil(pickup.eta)} min`
            : clock(data.pickupTime)
        }
        size={92}
        color={colors.lime}
        lines={1}
        style={styles.big}
      />
      <Txt color={colors.off} numberOfLines={1}>
        {pickup && !here ? 'away from' : 'at'} {place}
      </Txt>
      <Txt size={13} color={colors.off} style={styles.hint}>
        Board by scanning {driver}’s QR
      </Txt>
      <View style={styles.actions}>
        <Button
          label="Scan QR"
          color={colors.lime}
          height={54}
          style={styles.scan}
          onPress={() => navigation.navigate('ScanCode', {bookingId, driver})}
        />
        {ride.driverPhone && (
          <RoundButton
            icon="phone"
            label={`Call ${driver}`}
            color={colors.orange}
            size={56}
            onPress={() => Linking.openURL(`tel:${ride.driverPhone}`)}
          />
        )}
      </View>
      <View style={styles.person}>
        <Avatar name={ride.driverName} userId={ride.driverId} size={48} />
        <View style={styles.flex}>
          <Txt size={16} weight="semibold" color={colors.white}>
            {ride.driverName}
          </Txt>
          <Txt size={13} color={colors.off} numberOfLines={1}>
            {ride.vehicle && describeVehicle(ride.vehicle)}
          </Txt>
        </View>
        {ride.vehicle && (
          <CarPicture url={ride.vehicle.assetUrl} width={96} height={60} />
        )}
      </View>
    </MapScreen>
  );
};

export const DriverArrivedScreen = ({
  navigation,
  route,
}: ScreenProps<'DriverArrived'>) => {
  const {bookingId} = route.params;
  const {data, error, retry} = useBooking(bookingId, ['ACCEPTED']);
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const driver = first(data.ride.driverName);
  const car = data.ride.vehicle && `${describeVehicle(data.ride.vehicle)}. `;
  return (
    <Message
      color={colors.lime}
      icon="ridesBig"
      title={`${driver} is\nhere`}
      body={`${car ?? ''}Walk to ${data.pickupLabel ?? data.ride.pickupName}.`}
      primary={{
        label: 'Scan their QR',
        onPress: () => navigation.replace('ScanCode', {bookingId, driver}),
      }}
      link={{label: 'Back to the map', onPress: navigation.goBack}}>
      {data.ride.vehicle && (
        <CarPicture
          url={data.ride.vehicle.assetUrl}
          width="100%"
          height={170}
          style={styles.arrived}
        />
      )}
    </Message>
  );
};

export const NotMovingYetScreen = ({
  navigation,
  route,
}: ScreenProps<'NotMovingYet'>) => (
  <Message
    color={colors.blue}
    icon="pinBig"
    circle={colors.lime}
    title={'Not moving\nyet'}
    body={`You will see the car on the map once ${route.params.driver} starts the ride.`}
    primary={{
      label: 'Back to my trips',
      onPress: () => navigation.navigate('Trips'),
    }}
  />
);

const styles = StyleSheet.create({
  flex: {flex: 1},
  arrived: {alignSelf: 'stretch', marginTop: 24},
  big: {marginVertical: 4},
  hint: {marginTop: 16, marginBottom: 8},
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  scan: {flex: 1},
  person: {flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20},
});

export default OnTheWayScreen;
