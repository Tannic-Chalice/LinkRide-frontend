import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {Booking, cancelBooking, getBooking} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import {Button, Link} from '../../ui/Button';
import Message, {Loading, Problem} from '../../ui/Message';
import Pulse from '../../ui/Pulse';
import Ripple from '../../ui/Ripple';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import Ticket from '../../ui/Ticket';
import {colors} from '../../ui/theme';
import {useBooking} from '../../ui/useBooking';
import {useLoad} from '../../ui/useLoad';
import {capitalize, clock, day, first, money, plural} from '../../utils/words';

const pickupName = ({pickupLabel, ride}: Booking) =>
  pickupLabel ?? ride.pickupName;

export const RequestSentScreen = ({
  navigation,
  route,
}: ScreenProps<'RequestSent'>) => {
  const {bookingId} = route.params;
  const {toast, busy, run} = useAction();
  const {data, error, retry} = useBooking(
    bookingId,
    ['PENDING'],
    ({status}) => {
      if (status === 'ACCEPTED') {
        navigation.replace('SeatConfirmed', {bookingId});
      }
      return status === 'ACCEPTED';
    },
  );
  if (error) {
    return <Problem error={error} onRetry={retry} />;
  }
  if (!data) {
    return <Loading />;
  }
  const driver = first(data.ride.driverName);
  return (
    <Screen
      color={colors.blue}
      toast={toast}
      footer={
        <>
          <View style={styles.summary}>
            <Txt size={15} weight="semibold" color={colors.white}>
              {clock(data.pickupTime)} from {pickupName(data)}
            </Txt>
            <Txt size={13} color={colors.white}>
              {money(data.fareEstimate)} · {plural(data.seatsRequested, 'seat')}
            </Txt>
          </View>
          <Button
            label="Cancel request"
            color={colors.white}
            busy={busy}
            onPress={() =>
              run(async () => {
                await cancelBooking(bookingId);
                navigation.popToTop();
              })
            }
          />
          <Link
            label="Back to rides"
            color={colors.white}
            onPress={navigation.popToTop}
          />
        </>
      }>
      <View style={styles.center}>
        <Ripple size={240}>
          <View style={styles.outer}>
            <View style={styles.inner}>
              <Avatar
                name={data.ride.driverName}
                userId={data.ride.driverId}
                size={120}
              />
            </View>
          </View>
        </Ripple>
        <Title size={80} color={colors.lime} center>
          Asked!
        </Title>
        <Txt size={16} color={colors.white} center style={styles.wait}>
          Waiting for {driver} to say yes. We will tell you here and in Updates.
        </Txt>
      </View>
    </Screen>
  );
};

export const WaitingForReplyScreen = ({
  navigation,
  route,
}: ScreenProps<'WaitingForReply'>) => {
  const {bookingId} = route.params;
  const {toast, busy, run} = useAction();
  const {data, error, retry} = useBooking(
    bookingId,
    ['PENDING'],
    ({status}) => {
      if (status === 'ACCEPTED') {
        navigation.replace('SeatConfirmed', {bookingId});
      }
      return status === 'ACCEPTED';
    },
  );
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const driver = first(data.ride.driverName);
  return (
    <Screen
      color={colors.blue}
      back
      toast={toast}
      footer={
        <Button
          label="Cancel request"
          color={colors.white}
          busy={busy}
          onPress={() =>
            run(async () => {
              await cancelBooking(bookingId);
              navigation.goBack();
            })
          }
        />
      }>
      <Title size={52} color={colors.white}>
        {`Waiting on\n${driver}`}
      </Title>
      <View style={styles.ticket}>
        <Title size={56}>{clock(data.pickupTime)}</Title>
        <Txt size={15} color={colors.muted}>
          {capitalize(day(data.pickupTime))},{' '}
          {plural(data.seatsRequested, 'seat')}
        </Txt>
        <Txt size={15} weight="semibold" style={styles.gap}>
          {pickupName(data)} to {data.dropLabel ?? data.ride.destinationName}
        </Txt>
        <Txt size={14}>
          About {money(data.fareEstimate)}, paid to the driver
        </Txt>
        <Pulse style={styles.pending}>
          <Txt size={12} weight="bold">
            Pending
          </Txt>
        </Pulse>
      </View>
      <Txt color={colors.white}>Phone numbers show once {driver} says yes.</Txt>
    </Screen>
  );
};

export const SeatConfirmedScreen = ({
  navigation,
  route,
}: ScreenProps<'SeatConfirmed'>) => {
  const {bookingId} = route.params;
  const {data, error, retry} = useLoad(() => getBooking(bookingId));
  // The ticket prints first.
  const [printed, setPrinted] = useState(false);
  if (error) {
    return <Problem error={error} onRetry={retry} />;
  }
  if (!data) {
    return <Loading />;
  }
  if (!printed) {
    return (
      <Screen color={colors.lime} scroll={false}>
        <Ticket
          from={pickupName(data)}
          to={data.dropLabel ?? data.ride.destinationName}
          time={clock(data.pickupTime)}
          seats={data.seatsRequested}
          onDone={() => setPrinted(true)}
        />
      </Screen>
    );
  }
  return (
    <Message
      color={colors.lime}
      icon="checkBig"
      title="You’re in."
      titleSize={64}
      body={`${first(data.ride.driverName)} said yes.`}
      primary={{
        label: 'See pickup',
        onPress: () => navigation.replace('OnTheWay', {bookingId}),
      }}
      link={{label: 'Back to home', onPress: navigation.popToTop}}>
      <View style={styles.confirmed}>
        <View style={styles.flex}>
          <Title size={46} color={colors.lime}>
            {clock(data.pickupTime)}
          </Title>
          <Txt color={colors.white} numberOfLines={2}>
            {pickupName(data)}, {day(data.pickupTime)}
          </Txt>
        </View>
        <Avatar
          name={data.ride.driverName}
          userId={data.ride.driverId}
          size={64}
        />
      </View>
    </Message>
  );
};

export const SeatDeclinedScreen = ({
  navigation,
  route,
}: ScreenProps<'SeatDeclined'>) => {
  const {data} = useLoad(() => getBooking(route.params.bookingId));
  const driver = data ? first(data.ride.driverName) : 'The driver';
  return (
    <Message
      color={colors.pink}
      icon="xBig"
      title={'Not this\ntime'}
      body={`${driver} could not take you on this one. Nothing was charged.`}
      primary={{label: 'See other rides', onPress: navigation.popToTop}}
    />
  );
};

export const RequestExpiredScreen = ({
  navigation,
}: ScreenProps<'RequestExpired'>) => (
  <Message
    color={colors.orange}
    icon="clockBig"
    title={'Too late\nfor this one'}
    body="The ride left before the driver replied."
    primary={{label: 'Find another', onPress: navigation.popToTop}}
  />
);

export const RideCancelledScreen = ({
  navigation,
  route,
}: ScreenProps<'RideCancelled'>) => {
  const {data} = useLoad(() => getBooking(route.params.bookingId));
  const by =
    data?.cancelledBy === 'PASSENGER'
      ? 'You'
      : data
      ? first(data.ride.driverName)
      : 'The driver';
  return (
    <Message
      color={colors.pink}
      icon="xBig"
      title={'Ride\ncancelled'}
      body={
        data
          ? `${by} cancelled the ${clock(data.pickupTime)} ride.`
          : 'This ride was cancelled.'
      }
      primary={{label: 'See other rides', onPress: navigation.popToTop}}
      link={{
        label: 'Back to my trips',
        onPress: () => navigation.navigate('Trips'),
      }}
    />
  );
};

export const MarkedNoShowScreen = ({
  navigation,
  route,
}: ScreenProps<'MarkedNoShow'>) => (
  <Message
    color={colors.ink}
    icon="xBig"
    circle={colors.orange}
    title={'Missed\nthe ride'}
    body="Your driver marked that you were not at the pickup. Your seat was released."
    primary={{label: 'Back to home', onPress: navigation.popToTop}}
    link={{
      label: 'That is wrong, report it',
      onPress: () =>
        navigation.navigate('Report', {bookingId: route.params.bookingId}),
    }}
  />
);

const styles = StyleSheet.create({
  flex: {flex: 1},
  center: {alignItems: 'center', paddingTop: 44},
  outer: {
    width: 240,
    height: 240,
    borderRadius: 120,
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  inner: {
    width: 180,
    height: 180,
    borderRadius: 90,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  wait: {marginTop: 20, maxWidth: 280},
  summary: {
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  ticket: {
    borderRadius: 32,
    padding: 24,
    marginTop: 28,
    marginBottom: 20,
    gap: 6,
    backgroundColor: colors.white,
  },
  gap: {marginTop: 12},
  pending: {
    alignSelf: 'flex-start',
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 5,
    marginTop: 4,
    backgroundColor: colors.lime,
  },
  confirmed: {
    alignSelf: 'stretch',
    marginTop: 28,
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.ink,
  },
});
