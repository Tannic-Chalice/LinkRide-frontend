import React, {useEffect} from 'react';
import {Share, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {Booking, getBooking, getTracking} from '../../services/rides';
import {formatPlate} from '../../services/vehicles';
import {Button, Link} from '../../ui/Button';
import MapScreen from '../../ui/MapScreen';
import Message, {Loading, Problem} from '../../ui/Message';
import {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useBooking} from '../../ui/useBooking';
import {useLoad} from '../../ui/useLoad';
import {parseDate} from '../../utils/date';
import {clock, first, minutesUntil} from '../../utils/words';

// When this rider should arrive: live once the car moves, planned before that.
const arrival = async (booking: Booking) => {
  const tracking =
    booking.ride.status === 'IN_PROGRESS'
      ? await getTracking(booking.rideId)
      : undefined;
  const drop = tracking?.passengerEtas.find(
    eta => eta.bookingId === booking.bookingId && eta.stop === 'DROPOFF',
  );
  const planned = new Date(
    parseDate(booking.ride.departureTime).getTime() +
      (booking.ride.estimatedDurationSeconds ?? 0) * 1000,
  );
  return {
    tracking,
    arrived: drop?.arrivalState === 'ARRIVED',
    time: drop ? parseDate(drop.eta) : planned,
  };
};

const InRideScreen = ({navigation, route}: ScreenProps<'InRide'>) => {
  const {bookingId} = route.params;
  const {data, error, retry} = useBooking(bookingId, ['CHECKED_IN']);
  const {data: live, reload} = useLoad(
    async () => (data ? await arrival(data) : undefined),
    5000,
  );
  const status = data?.ride.status;
  useEffect(() => {
    reload();
    if (status === 'SCHEDULED') {
      navigation.navigate('NotMovingYet', {
        driver: first(data!.ride.driverName),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);
  const arrived = live?.arrived;
  useEffect(() => {
    if (arrived) {
      navigation.replace('Arrived', {bookingId});
    }
  }, [arrived, bookingId, navigation]);

  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const {ride} = data;
  const from = {latitude: data.pickupLat, longitude: data.pickupLng};
  const to = {latitude: data.dropLat, longitude: data.dropLng};
  return (
    <MapScreen
      color={colors.lime}
      top={488}
      back
      polyline={ride.routePolyline}
      stops={[from, to]}
      own={[from, to]}
      next={to}
      car={
        live?.tracking && {
          latitude: live.tracking.lastLatitude,
          longitude: live.tracking.lastLongitude,
        }
      }>
      <Txt size={17} weight="semibold" numberOfLines={1}>
        {status === 'SCHEDULED' ? 'Leaving soon for' : 'On the way to'}{' '}
        {ride.destinationName}
      </Txt>
      <Title size={88} lines={1} style={styles.big}>
        {status === 'SCHEDULED'
          ? clock(ride.departureTime)
          : `${live ? minutesUntil(live.time) : '–'} min`}
      </Title>
      <Txt weight="medium" numberOfLines={1}>
        With {ride.driverName},{' '}
        {ride.vehicle && formatPlate(ride.vehicle.numberPlate)}
      </Txt>
      <View style={styles.actions}>
        <Button
          label="Share my trip"
          height={56}
          style={styles.flex}
          onPress={() => navigation.navigate('ShareTrip', {bookingId})}
        />
        <Button
          label="Report"
          height={56}
          color={colors.white}
          textColor={colors.orange}
          style={styles.flex}
          onPress={() => navigation.navigate('Report', {bookingId})}
        />
      </View>
      {status === 'IN_PROGRESS' && (
        <Link
          label="I have arrived"
          size={16}
          onPress={() => navigation.replace('Arrived', {bookingId})}
        />
      )}
    </MapScreen>
  );
};

export const ShareTripScreen = ({
  navigation,
  route,
}: ScreenProps<'ShareTrip'>) => {
  const {toast, busy, run} = useAction();
  const send = () =>
    run(async () => {
      const booking = await getBooking(route.params.bookingId);
      const {time} = await arrival(booking);
      const {driverName, vehicle, pickupName, destinationName} = booking.ride;
      const car = vehicle
        ? ` in a ${[vehicle.colour, vehicle.carMake, vehicle.carModel]
            .filter(Boolean)
            .join(' ')}, ${formatPlate(vehicle.numberPlate)}`
        : '';
      const {action} = await Share.share({
        message:
          `I am on a LinkRide with ${driverName}${car}. ` +
          `${booking.pickupLabel ?? pickupName} to ${destinationName}, ` +
          `arriving about ${clock(time)}.`,
      });
      if (action === Share.sharedAction) {
        navigation.goBack();
      }
    });
  return (
    <Message
      color={colors.blue}
      icon="shareBig"
      circle={colors.lime}
      iconColor={colors.ink}
      title={'Share your\ntrip'}
      body="Send a friend the driver, number plate and your arrival time."
      back
      busy={busy}
      toast={toast}
      primary={{label: 'Send the details', onPress: send}}
    />
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  big: {marginVertical: 4},
  actions: {flexDirection: 'row', gap: 12, marginTop: 20, marginBottom: 14},
});

export default InRideScreen;
