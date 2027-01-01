import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getBooking, markPaid, PaymentMethod} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import {Button, Link} from '../../ui/Button';
import {Field} from '../../ui/Fields';
import {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {isOwed} from '../../utils/booking';
import {first, money} from '../../utils/words';

const ArrivedScreen = ({navigation, route}: ScreenProps<'Arrived'>) => {
  const {bookingId} = route.params;
  const {data, error, retry} = useLoad(() => getBooking(bookingId));
  const {toast, busy, run} = useAction();
  const [reference, setReference] = useState('');
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const paid = !isOwed(data);
  const disputed = !paid && !!data.paymentDisputedAt;
  const name = data.ride.driverName;
  const next = () => {
    // A ride already rated has nothing left after paying.
    if (data.myRating) {
      navigation.popToTop();
    } else {
      navigation.replace('FinishingRide', {
        bookingId,
        name,
        userId: data.ride.driverId,
      });
    }
  };
  const pay = (method: PaymentMethod) =>
    run(async () => {
      const id = /^\d{12}$/.test(reference) ? reference : undefined;
      await markPaid(bookingId, method, method === 'UPI' ? id : undefined);
      next();
    });
  return (
    <Screen
      color={colors.orange}
      toast={toast}
      footer={
        <>
          {paid ? (
            <Button label="Next" onPress={next} />
          ) : (
            <>
              <Button
                label="I paid by UPI"
                busy={busy}
                onPress={() => pay('UPI')}
              />
              <Button
                label="I paid cash"
                color={colors.white}
                textColor={colors.ink}
                busy={busy}
                onPress={() => pay('CASH')}
              />
            </>
          )}
          <Link
            label="The amount looks wrong"
            onPress={() => navigation.navigate('Report', {bookingId})}
          />
        </>
      }>
      {/* Smaller while money is owed, so the ID box stays above the buttons. */}
      <Title
        size={paid ? 88 : 48}
        style={paid ? styles.title : styles.titleOwed}>
        {paid ? 'You’re\nthere.' : 'You’re there.'}
      </Title>
      {disputed && (
        <Txt size={15} weight="semibold" style={styles.notice}>
          {first(name)} says your payment was not received. Check with them,
          then tell us again.
        </Txt>
      )}
      <View style={[styles.card, !paid && styles.cardOwed]}>
        <Avatar name={name} userId={data.ride.driverId} size={paid ? 72 : 52} />
        <Txt size={18} weight="semibold">
          {paid ? `You paid ${first(name)}` : `Pay ${first(name)}`}
        </Txt>
        <Title size={paid ? 96 : 68} lines={1}>
          {money(data.fareEstimate)}
        </Title>
        <Txt size={13} color={colors.muted}>
          UPI or cash, straight to the driver
        </Txt>
      </View>
      {!paid && (
        <View style={styles.reference}>
          <Field
            label="Transaction ID (optional)"
            value={reference}
            onChangeText={setReference}
            keyboardType="number-pad"
            maxLength={12}
          />
        </View>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {marginTop: 50, marginLeft: 4},
  notice: {marginTop: 20, marginLeft: 4},
  titleOwed: {marginTop: 8, marginLeft: 4},
  reference: {marginTop: 12},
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
  cardOwed: {minHeight: 0, marginTop: 16, padding: 14, gap: 4},
});

export default ArrivedScreen;
