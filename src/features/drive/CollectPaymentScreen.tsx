import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import {ScreenProps} from '../../navigation/routes';
import {getProfile} from '../../services/account';
import {
  Booking,
  getRideBookings,
  markPaymentNotReceived,
  markPaymentReceived,
} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import {Button, Link} from '../../ui/Button';
import {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import RollingTitle from '../../ui/RollingTitle';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {upiLink} from '../../utils/upi';
import {first, money} from '../../utils/words';

const paymentState = ({
  paymentReceivedAt,
  paymentDisputedAt,
  riderPaidAt,
  paymentMethod,
}: Booking): [string, string] => {
  if (paymentReceivedAt) {
    return ['Paid', colors.green];
  }
  if (paymentDisputedAt) {
    return ['Disputed', colors.orange];
  }
  if (!riderPaidAt) {
    return ['Waiting', colors.orange];
  }
  const how =
    paymentMethod === 'UPI'
      ? ' by UPI'
      : paymentMethod === 'CASH'
      ? ' cash'
      : '';
  return [`Says they paid${how}`, colors.green];
};

const CollectPaymentScreen = ({
  navigation,
  route,
}: ScreenProps<'CollectPayment'>) => {
  const {data, error, reload, retry} = useLoad(
    () => getRideBookings(route.params.rideId),
    5000,
  );
  const {toast, busy, run} = useAction();
  const {data: profile} = useLoad(getProfile);
  // The rider whose QR is showing.
  const [open, setOpen] = useState<string>();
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
  const answer = (send: () => Promise<unknown>) =>
    run(async () => {
      await send();
      await reload();
    });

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
        {riders.map(booking => {
          const {bookingId, passengerName, paymentReceivedAt} = booking;
          const [label, color] = paymentState(booking);
          const amount = booking.paidAmount ?? booking.fareEstimate;
          const claimed = !!booking.riderPaidAt && !booking.paymentDisputedAt;
          return (
            <View key={bookingId} style={styles.card}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={passengerName}
                disabled={!!paymentReceivedAt}
                onPress={() =>
                  setOpen(open === bookingId ? undefined : bookingId)
                }
                style={styles.rider}>
                <Avatar
                  name={passengerName}
                  userId={booking.passengerId}
                  size={56}
                />
                <View style={styles.flex}>
                  <Txt size={16} weight="semibold" numberOfLines={1}>
                    {passengerName}
                  </Txt>
                  <Txt size={13} weight="semibold" color={color}>
                    {label}
                  </Txt>
                </View>
                <Title size={26}>{money(amount)}</Title>
              </Pressable>
              {!paymentReceivedAt && open === bookingId && profile && (
                <View style={styles.code}>
                  {profile.upiId ? (
                    <>
                      <QRCode
                        size={200}
                        value={upiLink(profile.upiId, profile.fullName, amount)}
                      />
                      <Txt size={13} color={colors.muted}>
                        {first(passengerName)} scans this with any UPI app
                      </Txt>
                    </>
                  ) : (
                    <Link
                      label="Add your UPI ID"
                      onPress={() => navigation.navigate('MyDetails')}
                    />
                  )}
                </View>
              )}
              {!paymentReceivedAt && (
                <View style={styles.answers}>
                  <Button
                    label="Got it"
                    accessibilityLabel={`Got it from ${first(passengerName)}`}
                    height={48}
                    color="rgba(20, 18, 15, 0.1)"
                    textColor={colors.ink}
                    style={styles.flex}
                    busy={busy}
                    onPress={() => answer(() => markPaymentReceived(bookingId))}
                  />
                  {claimed && (
                    <Button
                      label="Not received"
                      accessibilityLabel={`Not received from ${first(
                        passengerName,
                      )}`}
                      height={48}
                      color="rgba(20, 18, 15, 0.1)"
                      textColor={colors.ink}
                      style={styles.flex}
                      busy={busy}
                      onPress={() =>
                        answer(() => markPaymentNotReceived(bookingId))
                      }
                    />
                  )}
                </View>
              )}
            </View>
          );
        })}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  title: {marginTop: 44},
  list: {marginTop: 20, gap: 12},
  card: {borderRadius: 28, backgroundColor: colors.white},
  rider: {
    height: 84,
    paddingLeft: 14,
    paddingRight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  code: {alignItems: 'center', gap: 12, paddingVertical: 12},
  answers: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
});

export default CollectPaymentScreen;
