import React from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getBooking, markPaid} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import {Button, Link} from '../../ui/Button';
import {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {first, money} from '../../utils/words';

const ArrivedScreen = ({navigation, route}: ScreenProps<'Arrived'>) => {
  const {bookingId} = route.params;
  const {data, error, retry} = useLoad(() => getBooking(bookingId));
  const {toast, busy, run} = useAction();
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const paid = !!data.riderPaidAt || !!data.paymentReceivedAt;
  const name = data.ride.driverName;
  return (
    <Screen
      color={colors.orange}
      toast={toast}
      footer={
        <>
          <Button
            label={paid ? 'Next' : 'I have paid'}
            busy={busy}
            onPress={() =>
              run(async () => {
                if (!paid) {
                  await markPaid(bookingId);
                }
                navigation.replace('FinishingRide', {
                  bookingId,
                  name,
                  userId: data.ride.driverId,
                });
              })
            }
          />
          <Link
            label="The amount looks wrong"
            onPress={() => navigation.navigate('Report', {bookingId})}
          />
        </>
      }>
      <Title size={88} style={styles.title}>
        {'You’re\nthere.'}
      </Title>
      <View style={styles.card}>
        <Avatar name={name} userId={data.ride.driverId} size={72} />
        <Txt size={18} weight="semibold">
          {paid ? `You paid ${first(name)}` : `Pay ${first(name)}`}
        </Txt>
        <Title size={96} lines={1}>
          {money(data.fareEstimate)}
        </Title>
        <Txt size={13} color={colors.muted}>
          UPI or cash, straight to the driver
        </Txt>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {marginTop: 50, marginLeft: 4},
  card: {
    minHeight: 300,
    marginTop: 40,
    borderRadius: 36,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.white,
  },
});

export default ArrivedScreen;
