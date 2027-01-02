import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {
  acceptBooking,
  getReceivedBookings,
  rejectBooking,
} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import {Button} from '../../ui/Button';
import {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors, textOn} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {clock, day, money, plural} from '../../utils/words';

const COLORS = [colors.blue, colors.pink, colors.orange];

const RideRequestsScreen = ({navigation}: ScreenProps<'RideRequests'>) => {
  const {data, error, reload, retry} = useLoad(getReceivedBookings, 15000);
  const {toast, run} = useAction();
  const [answering, setAnswering] = useState('');
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const asking = data
    .filter(({status}) => status === 'PENDING')
    .sort((a, b) => a.pickupTime.localeCompare(b.pickupTime));

  const answer = (id: string, accept: boolean) =>
    run(async () => {
      setAnswering(`${id}${accept}`);
      try {
        await (accept ? acceptBooking(id) : rejectBooking(id));
      } finally {
        setAnswering('');
        // It may have been cancelled meanwhile, so always look again.
        await reload();
      }
    });

  return (
    <Screen
      color={colors.white}
      back={() => navigation.navigate('DriverHome')}
      tab="Rides"
      toast={toast}
      onRefresh={reload}>
      <Title size={60} style={styles.title}>
        {'Who’s\nasking'}
      </Title>
      {asking.map((booking, index) => {
        const color = COLORS[index % COLORS.length];
        const text = textOn(color);
        const id = booking.bookingId;
        return (
          <View key={id} style={[styles.card, {backgroundColor: color}]}>
            <View style={styles.person}>
              <Avatar
                name={booking.passengerName}
                userId={booking.passengerId}
                size={64}
              />
              <View style={styles.flex}>
                <Title size={22} weight="displayBold" color={text} lines={1}>
                  {booking.passengerName}
                </Title>
                <Txt size={13} color={text}>
                  {clock(booking.pickupTime)} {day(booking.pickupTime)},{' '}
                  {plural(booking.seatsRequested, 'seat')}
                </Txt>
              </View>
              <Title size={30} color={text}>
                {money(booking.fareEstimate)}
              </Title>
            </View>
            <View>
              <Title size={22} weight="displayBold" color={text} lines={1}>
                {booking.pickupLabel ?? booking.ride.pickupName}
              </Title>
              <Txt size={13} color={text}>
                {booking.addedMinutes != null && booking.driverArrivalTime
                  ? `+${booking.addedMinutes} min, you reach at ${clock(
                      booking.driverArrivalTime,
                    )}`
                  : booking.pickupOffRouteMeters != null &&
                    `${(booking.pickupOffRouteMeters / 1000).toFixed(
                      1,
                    )} km off your way`}
              </Txt>
            </View>
            <View style={styles.actions}>
              <Button
                label="No, sorry"
                height={50}
                color={colors.white}
                busy={answering === `${id}false`}
                style={styles.flex}
                onPress={() => answer(id, false)}
              />
              <Button
                label="Take them"
                height={50}
                textColor={colors.lime}
                busy={answering === `${id}true`}
                style={styles.flex}
                onPress={() => answer(id, true)}
              />
            </View>
          </View>
        );
      })}
      {!asking.length && (
        <Txt size={16} color={colors.muted}>
          Nobody is waiting for an answer.
        </Txt>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  title: {marginBottom: 24},
  card: {
    minHeight: 224,
    borderRadius: 32,
    padding: 20,
    marginBottom: 14,
    justifyContent: 'space-between',
    gap: 14,
  },
  person: {flexDirection: 'row', alignItems: 'center', gap: 14},
  actions: {flexDirection: 'row', gap: 10},
});

export default RideRequestsScreen;
