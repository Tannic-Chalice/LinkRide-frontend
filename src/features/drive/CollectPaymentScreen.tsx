import React from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getRideBookings, markPaymentReceived} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import {Button} from '../../ui/Button';
import {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import RollingTitle from '../../ui/RollingTitle';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {first, money} from '../../utils/words';

const CollectPaymentScreen = ({
  navigation,
  route,
}: ScreenProps<'CollectPayment'>) => {
  const {data, error, reload, retry} = useLoad(
    () => getRideBookings(route.params.rideId),
    5000,
  );
  const {toast, busy, run} = useAction();
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const riders = data.filter(({status}) => status === 'COMPLETED');
  const total = riders.reduce(
    (sum, {fareEstimate}) => sum + (fareEstimate ?? 0),
    0,
  );
  const owing = riders.find(({paymentReceivedAt}) => !paymentReceivedAt);

  const finish = () => {
    const [person, ...next] = riders.map(
      ({bookingId, passengerName, passengerId}) => ({
        bookingId,
        name: passengerName,
        userId: passengerId,
      }),
    );
    if (person) {
      navigation.replace('Rate', {...person, rider: true, next});
    } else {
      navigation.navigate('DriverHome');
    }
  };

  return (
    <Screen
      color={colors.lime}
      toast={toast}
      footer={<Button label="All done" onPress={finish} />}>
      <Title size={34} style={styles.title}>
        Collect
      </Title>
      <RollingTitle value={money(total)} size={140} lines={1} />
      <View style={styles.list}>
        {riders.map(booking => (
          <View key={booking.bookingId} style={styles.rider}>
            <Avatar
              name={booking.passengerName}
              userId={booking.passengerId}
              size={56}
            />
            <View style={styles.flex}>
              <Txt size={16} weight="semibold" numberOfLines={1}>
                {booking.passengerName}
              </Txt>
              <Txt
                size={13}
                weight="semibold"
                color={
                  booking.paymentReceivedAt || booking.riderPaidAt
                    ? colors.green
                    : colors.orange
                }>
                {booking.paymentReceivedAt
                  ? 'Paid'
                  : booking.riderPaidAt
                  ? 'Says they paid'
                  : 'Waiting'}
              </Txt>
            </View>
            <Title size={26}>{money(booking.fareEstimate)}</Title>
          </View>
        ))}
        {owing && (
          <Button
            label={`Got ${owing.riderPaidAt ? 'it' : 'cash'} from ${first(
              owing.passengerName,
            )}`}
            height={56}
            color="rgba(20, 18, 15, 0.1)"
            textColor={colors.ink}
            busy={busy}
            onPress={() =>
              run(async () => {
                await markPaymentReceived(owing.bookingId);
                await reload();
              })
            }
          />
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  title: {marginTop: 44},
  list: {marginTop: 20, gap: 12},
  rider: {
    height: 84,
    borderRadius: 28,
    paddingLeft: 14,
    paddingRight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
  },
});

export default CollectPaymentScreen;
