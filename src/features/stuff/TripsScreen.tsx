import React from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege, shortName} from '../../services/account';
import {metersBetween} from '../../services/location';
import {Booking, getMyBookings} from '../../services/rides';
import {Button, Link, Pill} from '../../ui/Button';
import {Loading, Problem} from '../../ui/Message';
import {ChipRow} from '../../ui/RideRow';
import Screen from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {openBooking} from '../../utils/booking';
import {MONTHS, parseDate} from '../../utils/date';
import {capitalize, clock, day, first, money} from '../../utils/words';

const CAMPUS_METERS = 1500;

const TripsScreen = ({navigation}: ScreenProps<'Trips'>) => {
  const {data, error, reload, retry} = useLoad(async () => {
    const [bookings, college] = await Promise.all([
      getMyBookings(),
      getCollege(),
    ]);
    bookings.sort((a, b) => a.pickupTime.localeCompare(b.pickupTime));
    return {bookings, college};
  });
  if (error) {
    return <Problem error={error} onRetry={retry} />;
  }
  if (!data) {
    return <Loading />;
  }
  const {bookings, college} = data;
  const waiting = bookings.filter(({status}) => status === 'PENDING');
  const coming = bookings.filter(({status}) =>
    ['ACCEPTED', 'CHECKED_IN'].includes(status),
  );
  const done = bookings
    .filter(({status}) => status === 'COMPLETED')
    .reverse()
    .slice(0, 30);
  const toCampus = ({ride}: Booking) =>
    metersBetween(ride.destination, college.campus) < CAMPUS_METERS;
  const direction = (booking: Booking) =>
    toCampus(booking) ? `to ${shortName(college)}` : 'to home';
  const open = (booking: Booking) => openBooking(navigation, booking);

  return (
    <Screen
      color={colors.white}
      tab="Trips"
      onRefresh={reload}
      right={
        waiting.length > 0 && (
          <Pill
            label={`${waiting.length} waiting`}
            color={colors.ink}
            onPress={() => open(waiting[0])}
          />
        )
      }>
      <Title size={72} style={waiting.length ? styles.titleUp : styles.title}>
        Trips
      </Title>
      {coming.map(booking => (
        <View key={booking.bookingId} style={styles.card}>
          <Txt size={14} color={colors.white}>
            {booking.status === 'CHECKED_IN'
              ? 'You are in the car'
              : 'Coming up'}
          </Txt>
          <Title size={72} color={colors.lime}>
            {clock(booking.pickupTime)}
          </Title>
          <Txt size={15} color={colors.white}>
            {capitalize(day(booking.pickupTime))}, {direction(booking)} with{' '}
            {first(booking.ride.driverName)}
          </Txt>
          <View style={styles.actions}>
            <Button
              label="View ride"
              color={colors.white}
              height={40}
              style={styles.view}
              onPress={() => open(booking)}
            />
            {booking.status === 'ACCEPTED' && (
              <Link
                label="Cancel"
                color={colors.white}
                onPress={() =>
                  navigation.navigate('CancelBooking', {
                    bookingId: booking.bookingId,
                    driver: first(booking.ride.driverName),
                  })
                }
              />
            )}
          </View>
        </View>
      ))}
      {!coming.length && (
        <View style={styles.card}>
          <Txt size={14} color={colors.white}>
            Coming up
          </Txt>
          <Title size={44} color={colors.lime} style={styles.none}>
            {'Nothing\nbooked'}
          </Title>
          <Button
            label="Find a ride"
            color={colors.white}
            height={40}
            style={styles.view}
            onPress={() => navigation.navigate('Home')}
          />
        </View>
      )}
      {waiting.length > 1 && (
        <>
          <Title size={20} weight="displayBold" style={styles.heading}>
            Waiting for a yes
          </Title>
          {waiting.map(booking => (
            <ChipRow
              key={booking.bookingId}
              chip={clock(booking.pickupTime)}
              color={colors.lime}
              title={capitalize(direction(booking))}
              text={`${capitalize(day(booking.pickupTime))}, ${first(
                booking.ride.driverName,
              )}`}
              amount={money(booking.fareEstimate)}
              onPress={() => open(booking)}
            />
          ))}
        </>
      )}
      <Title size={20} weight="displayBold" style={styles.heading}>
        Done
      </Title>
      {done.map((booking, index) => {
        const date = parseDate(booking.pickupTime);
        return (
          <ChipRow
            key={booking.bookingId}
            chip={String(date.getDate())}
            chipBelow={MONTHS[date.getMonth()]}
            color={[colors.orange, colors.pink, colors.lime][index % 3]}
            title={capitalize(direction(booking))}
            text={`with ${first(booking.ride.driverName)}`}
            amount={money(booking.fareEstimate)}
            action="Book again"
            onAction={() =>
              navigation.navigate('PickTime', {
                origin: {
                  name: booking.pickupLabel ?? booking.ride.pickupName,
                  address: booking.pickupLabel ?? booking.ride.pickupName,
                  latitude: booking.pickupLat,
                  longitude: booking.pickupLng,
                },
                destination: {
                  name: booking.dropLabel ?? booking.ride.destinationName,
                  address: booking.dropLabel ?? booking.ride.destinationName,
                  latitude: booking.dropLat,
                  longitude: booking.dropLng,
                },
              })
            }
            onPress={() => open(booking)}
          />
        );
      })}
      {!done.length && (
        <Txt color={colors.muted}>Rides you finish show up here.</Txt>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {marginTop: 44, marginBottom: 24, marginLeft: 4},
  titleUp: {marginTop: -28, marginBottom: 24, marginLeft: 4},
  card: {
    minHeight: 220,
    borderRadius: 32,
    padding: 24,
    marginBottom: 12,
    justifyContent: 'space-between',
    backgroundColor: colors.blue,
  },
  none: {marginVertical: 12},
  actions: {flexDirection: 'row', alignItems: 'center', gap: 28, marginTop: 10},
  view: {alignSelf: 'flex-start', minWidth: 140},
  heading: {marginTop: 14, marginBottom: 14, marginLeft: 4},
});

export default TripsScreen;
