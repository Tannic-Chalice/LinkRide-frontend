import React, {useCallback, useEffect} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege, getProfile, shortName} from '../../services/account';
import {metersBetween} from '../../services/location';
import {
  Booking,
  getMyRides,
  getReceivedBookings,
  Ride,
} from '../../services/rides';
import {fetchAhead} from '../../services/screens';
import {setMode} from '../../state/mode';
import {openOfferRide} from '../../state/offer';
import BackToTrip from '../../ui/BackToTrip';
import Avatar from '../../ui/Avatar';
import Icon from '../../ui/Icon';
import {Loading, Problem} from '../../ui/Message';
import Screen from '../../ui/Screen';
import Segments from '../../ui/Segments';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {parseDate} from '../../utils/date';
import {capitalize, clock, day, money, plural} from '../../utils/words';

const WEEK_MS = 7 * 86400000;
const CAMPUS_METERS = 1500;

// Rides still to be driven, the soonest first. The one under way leads.
const upcoming = (rides: Ride[]) =>
  rides
    .filter(({status}) => status === 'SCHEDULED' || status === 'IN_PROGRESS')
    .sort(
      (a, b) =>
        a.status.localeCompare(b.status) ||
        a.departureTime.localeCompare(b.departureTime),
    );

const earnings = (bookings: Booking[]) => {
  const done = bookings.filter(
    ({status, pickupTime}) =>
      status === 'COMPLETED' &&
      parseDate(pickupTime).getTime() > Date.now() - WEEK_MS,
  );
  return {
    seats: done.reduce((sum, {seatsRequested}) => sum + seatsRequested, 0),
    total: done.reduce((sum, {fareEstimate}) => sum + (fareEstimate ?? 0), 0),
  };
};

const DriverHomeScreen = ({navigation}: ScreenProps<'DriverHome'>) => {
  useFocusEffect(useCallback(() => setMode('driving'), []));
  const {data, error, reload, retry, fresh} = useLoad(
    async () => {
      const [rides, bookings, college, me] = await Promise.all([
        getMyRides(),
        getReceivedBookings(),
        getCollege(),
        getProfile(),
      ]);
      return {rides: upcoming(rides), bookings, college, me};
    },
    20000,
    'driverHome',
  );
  useEffect(() => {
    if (fresh) {
      fetchAhead();
    }
  }, [fresh]);
  if (error) {
    return <Problem error={error} onRetry={retry} />;
  }
  if (!data) {
    return <Loading />;
  }
  const {rides, bookings, college, me} = data;
  const asking = bookings
    .filter(({status}) => status === 'PENDING')
    .sort((a, b) => a.pickupTime.localeCompare(b.pickupTime));
  const week = earnings(bookings);
  const [next, ...later] = rides;
  const about = (ride: Ride) => {
    const home = metersBetween(ride.pickup, college.campus) < CAMPUS_METERS;
    const taken = ride.offeredSeats - ride.availableSeats;
    return `${capitalize(day(ride.departureTime))} ${
      home ? 'from' : 'to'
    } ${shortName(college)}, ${taken} of ${plural(
      ride.offeredSeats,
      'seat',
    )} taken`;
  };
  const open = (ride: Ride) =>
    ride.status === 'IN_PROGRESS'
      ? navigation.navigate('Driving', {rideId: ride.rideId})
      : navigation.navigate('TripDetails', {rideId: ride.rideId});

  return (
    <Screen color={colors.ink} tab="Rides" onRefresh={reload}>
      <BackToTrip />
      <View style={styles.row}>
        <Segments
          options={['Driving', 'Riding']}
          selected={0}
          onSelect={() => navigation.navigate('Home')}
          color="rgba(255, 255, 255, 0.16)"
          selectedColor={colors.lime}
          textColor={colors.white}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="My profile"
          onPress={() => navigation.navigate('Me')}>
          <Avatar name={me.fullName} userId={me.id} />
        </Pressable>
      </View>
      <Title size={58} color={colors.lime} style={styles.title}>
        {asking.length === 0
          ? 'Nobody\nasking yet.'
          : asking.length === 1
          ? '1 person\nwants in.'
          : `${asking.length} people\nwant in.`}
      </Title>
      {asking.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="See requests"
          onPress={() => navigation.navigate('RideRequests')}
          style={styles.requests}>
          <View style={styles.people}>
            {asking
              .slice(0, 2)
              .map(({bookingId, passengerName, passengerId}, index) => (
                <View key={bookingId} style={index > 0 && styles.overlap}>
                  <Avatar name={passengerName} userId={passengerId} size={52} />
                </View>
              ))}
          </View>
          <View style={styles.flex}>
            <Title size={20} weight="displayBold">
              See requests
            </Title>
            <Txt size={13} color={colors.muted}>
              Reply before {clock(asking[0].ride.departureTime)}
              {day(asking[0].ride.departureTime) !== 'today' &&
                ` ${day(asking[0].ride.departureTime)}`}
            </Txt>
          </View>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Your next drive"
        disabled={!next}
        onPress={() => open(next)}
        style={styles.next}>
        <Txt color={colors.white}>
          {next?.status === 'IN_PROGRESS'
            ? 'You are driving'
            : 'Your next drive'}
        </Txt>
        <Title size={next ? 64 : 34} color={colors.white}>
          {next ? clock(next.departureTime) : 'None planned'}
        </Title>
        <Txt color={colors.white}>
          {next ? about(next) : 'Offer a ride to fill your seats.'}
        </Txt>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Offer a ride"
        onPress={() => openOfferRide(navigation)}
        style={styles.offer}>
        <Title size={34}>{'Offer a\nride'}</Title>
        <View style={styles.plus}>
          <Icon name="plus" color={colors.lime} />
        </View>
      </Pressable>
      {later.map(ride => (
        <Pressable
          key={ride.rideId}
          accessibilityRole="button"
          accessibilityLabel={`Drive at ${clock(ride.departureTime)}`}
          onPress={() => open(ride)}
          style={styles.later}>
          <Title size={26} color={colors.white}>
            {clock(ride.departureTime)}
          </Title>
          <Txt size={13} color={colors.off} style={styles.flex}>
            {about(ride)}
          </Txt>
        </Pressable>
      ))}
      <View style={styles.week}>
        <Txt color={colors.off}>This week</Txt>
        <Title size={20} weight="displayBold" color={colors.white}>
          {money(week.total)} from {plural(week.seats, 'seat')}
        </Title>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  row: {flexDirection: 'row', justifyContent: 'space-between'},
  title: {marginTop: 26, marginBottom: 24, marginLeft: 4},
  requests: {
    height: 86,
    borderRadius: 28,
    marginBottom: 12,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
  },
  people: {flexDirection: 'row'},
  overlap: {marginLeft: -16},
  next: {
    minHeight: 150,
    borderRadius: 32,
    marginBottom: 12,
    paddingHorizontal: 24,
    paddingVertical: 18,
    justifyContent: 'space-between',
    backgroundColor: colors.blue,
  },
  offer: {
    height: 120,
    borderRadius: 32,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.orange,
  },
  plus: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  later: {
    minHeight: 64,
    borderRadius: 24,
    marginTop: 12,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  week: {
    gap: 4,
    marginTop: 22,
    marginHorizontal: 4,
  },
});

export default DriverHomeScreen;
