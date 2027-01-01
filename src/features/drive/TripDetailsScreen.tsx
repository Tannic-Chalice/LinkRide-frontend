import React from 'react';
import {Linking, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {cancelBooking, cancelRide, startRide} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import {Button, Link} from '../../ui/Button';
import MapScreen from '../../ui/MapScreen';
import Message, {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useRide} from '../../ui/useRide';
import {capitalize, clock, day, first, plural} from '../../utils/words';

const TripDetailsScreen = ({navigation, route}: ScreenProps<'TripDetails'>) => {
  const {rideId} = route.params;
  const {data, error, retry} = useRide(rideId);
  const {toast, busy, run} = useAction();
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const {ride, riders} = data;
  const open = ride.status === 'SCHEDULED';
  return (
    <MapScreen
      color={colors.white}
      top={300}
      back
      toast={toast}
      polyline={ride.routePolyline}
      stops={[ride.pickup, ride.destination]}>
      <View style={styles.top}>
        <Title size={56}>{clock(ride.departureTime)}</Title>
        <View style={styles.flex}>
          <Txt size={15} weight="semibold" numberOfLines={1}>
            {capitalize(day(ride.departureTime))}, to {ride.destination.name}
          </Txt>
          <Txt size={13} weight="semibold" color={colors.orange}>
            {ride.offeredSeats - ride.availableSeats} of{' '}
            {plural(ride.offeredSeats, 'seat')} taken
          </Txt>
        </View>
      </View>
      {riders.map(({bookingId, passengerName, passengerPhone, ...booking}) => (
        <View key={bookingId} style={styles.rider}>
          <Avatar name={passengerName} userId={booking.passengerId} size={46} />
          <View style={styles.flex}>
            <Txt size={16} weight="semibold" numberOfLines={1}>
              {passengerName}
            </Txt>
            <Txt size={13} color={colors.muted} numberOfLines={1}>
              {booking.pickupLabel ?? ride.pickup.name},{' '}
              {clock(booking.pickupTime)}
            </Txt>
          </View>
          {booking.status === 'ACCEPTED' && (
            <Link
              label="Remove"
              size={13}
              color={colors.orange}
              onPress={() =>
                navigation.navigate('RemoveRider', {
                  bookingId,
                  name: passengerName,
                  userId: booking.passengerId,
                })
              }
            />
          )}
          {passengerPhone && (
            <Link
              label="Call"
              size={13}
              color={colors.blue}
              onPress={() => Linking.openURL(`tel:${passengerPhone}`)}
            />
          )}
        </View>
      ))}
      {!riders.length && (
        <Txt size={15} color={colors.muted} style={styles.none}>
          Nobody has a seat yet.
        </Txt>
      )}
      <View style={styles.actions}>
        {riders.length > 0 && (
          <Button
            label="Board riders"
            color={colors.field}
            onPress={() => navigation.navigate('WhosAboard', {rideId})}
          />
        )}
        {open ? (
          <Button
            label="Start the ride"
            textColor={colors.lime}
            busy={busy}
            onPress={() =>
              run(async () => {
                await startRide(rideId);
                navigation.replace('Driving', {rideId});
              })
            }
          />
        ) : (
          ride.status === 'IN_PROGRESS' && (
            <Button
              label="Back to driving"
              onPress={() => navigation.replace('Driving', {rideId})}
            />
          )
        )}
        {open && (
          <Link
            label="Cancel this ride"
            color={colors.orange}
            onPress={() => navigation.navigate('CancelMyRide', {rideId})}
          />
        )}
      </View>
    </MapScreen>
  );
};

export const CancelMyRideScreen = ({
  navigation,
  route,
}: ScreenProps<'CancelMyRide'>) => {
  const {rideId} = route.params;
  const {data} = useRide(rideId);
  const {toast, busy, run} = useAction();
  return (
    <Screen
      color={colors.orange}
      back
      toast={toast}
      footer={
        <>
          <Button
            label="Cancel the ride"
            busy={busy}
            onPress={() =>
              run(async () => {
                await cancelRide(rideId);
                navigation.navigate('DriverHome');
              })
            }
          />
          <Link label="Keep it" onPress={navigation.goBack} />
        </>
      }>
      <Title size={56}>{'Cancel the\nwhole ride?'}</Title>
      <Txt size={15} style={styles.lead}>
        Every rider on it loses their seat and is told.
      </Txt>
      {data?.riders.map(({bookingId, passengerName, passengerId}) => (
        <View key={bookingId} style={styles.loser}>
          <Avatar name={passengerName} userId={passengerId} size={48} />
          <Txt size={16} weight="semibold">
            {passengerName}
          </Txt>
        </View>
      ))}
    </Screen>
  );
};

export const RemoveRiderScreen = ({
  navigation,
  route,
}: ScreenProps<'RemoveRider'>) => {
  const {bookingId, name, userId} = route.params;
  const {toast, busy, run} = useAction();
  return (
    <Message
      color={colors.pink}
      person={name}
      personId={userId}
      title={`Remove\n${first(name)}?`}
      back
      body="Their seat opens up again and they are told."
      toast={toast}
      busy={busy}
      primary={{
        label: 'Remove from this ride',
        onPress: () =>
          run(async () => {
            await cancelBooking(bookingId);
            navigation.goBack();
          }),
      }}
      link={{label: 'Keep them', onPress: navigation.goBack}}
    />
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  top: {flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 14},
  rider: {
    minHeight: 68,
    borderRadius: 24,
    marginBottom: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.field,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  none: {marginVertical: 20},
  actions: {gap: 12, marginTop: 8},
  lead: {marginTop: 18, marginBottom: 26},
  loser: {
    height: 72,
    borderRadius: 24,
    marginBottom: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
  },
});

export default TripDetailsScreen;
