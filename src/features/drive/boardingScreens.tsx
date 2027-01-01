import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import {ScreenProps} from '../../navigation/routes';
import {ApiError} from '../../services/api';
import {
  BoardingCode,
  emailCode,
  getBoardingCode,
  getBooking,
  startRide,
  verifyCode,
} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import {Button, Link, Pill} from '../../ui/Button';
import Icon from '../../ui/Icon';
import Keypad from '../../ui/Keypad';
import Message, {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {useRide} from '../../ui/useRide';
import {parseDate} from '../../utils/date';
import {first, list} from '../../utils/words';

const DIGITS = 6;

export const WhosAboardScreen = ({
  navigation,
  route,
}: ScreenProps<'WhosAboard'>) => {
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
  const missing = riders.filter(({status}) => status === 'ACCEPTED');
  const driving = ride.status === 'IN_PROGRESS';
  const names = list(missing.map(({passengerName}) => first(passengerName)));
  return (
    <Screen
      color={colors.lime}
      back
      toast={toast}
      footer={
        <>
          <Txt>
            {!riders.length
              ? 'Nobody has a seat on this ride.'
              : !missing.length
              ? 'Everyone is in.'
              : driving
              ? `Still to board: ${names}.`
              : `You can start now. ${names} can board on the way.`}
          </Txt>
          <Button
            label={driving ? 'Back to driving' : 'Start the ride'}
            busy={busy}
            onPress={() =>
              run(async () => {
                if (!driving) {
                  await startRide(rideId);
                }
                navigation.navigate('Driving', {rideId});
              })
            }
          />
        </>
      }>
      <Title size={60} style={styles.title}>
        {riders.length - missing.length} of {riders.length}
        {'\naboard'}
      </Title>
      {riders.map(({bookingId, passengerName, passengerId, status}) => (
        <View key={bookingId} style={styles.rider}>
          <Avatar name={passengerName} userId={passengerId} size={56} />
          <View style={styles.flex}>
            <Txt size={16} weight="semibold" numberOfLines={1}>
              {passengerName}
            </Txt>
            <Txt
              size={13}
              weight="semibold"
              color={status === 'CHECKED_IN' ? colors.green : colors.orange}>
              {status === 'CHECKED_IN' ? 'Checked in' : 'Not yet'}
            </Txt>
          </View>
          {status === 'CHECKED_IN' ? (
            <View style={styles.in}>
              <Icon name="check" color={colors.lime} />
            </View>
          ) : (
            <Pill
              textColor={colors.lime}
              label="Show QR"
              color={colors.ink}
              onPress={() =>
                navigation.navigate('ShowQr', {bookingId, name: passengerName})
              }
            />
          )}
        </View>
      ))}
    </Screen>
  );
};

export const ShowQrScreen = ({navigation, route}: ScreenProps<'ShowQr'>) => {
  const {bookingId, name} = route.params;
  const [code, setCode] = useState<BoardingCode>();
  const [now, setNow] = useState(Date.now());
  const [failed, setFailed] = useState<Error>();
  const {toast, busy, run} = useAction();
  const load = (fresh: boolean) =>
    run(
      async () => {
        setCode(await getBoardingCode(bookingId, fresh));
        setNow(Date.now());
        setFailed(undefined);
      },
      error => {
        if (!code) {
          setFailed(error);
          return true;
        }
      },
    );
  const left = code
    ? Math.floor((parseDate(code.expiresAt).getTime() - now) / 1000)
    : 0;

  useEffect(() => {
    load(false);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
    // Only once, when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Codes run out, so make a new one in time.
  const expired = !!code && left <= 0;
  useEffect(() => {
    if (expired) {
      load(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired]);

  // Close as soon as the rider has scanned it.
  const {data: booking} = useLoad(() => getBooking(bookingId), 3000);
  const aboard = booking?.status === 'CHECKED_IN';
  useEffect(() => {
    if (aboard) {
      navigation.goBack();
    }
  }, [aboard, navigation]);

  if (failed) {
    return <Problem error={failed} onRetry={() => load(false)} back />;
  }
  return (
    <Screen
      color={colors.blue}
      back
      toast={toast}
      footer={
        <>
          <Button
            label="Make a new code"
            color={colors.white}
            busy={busy}
            onPress={() => load(true)}
          />
          <Button
            label="Camera trouble? Email a code"
            color={colors.lime}
            disabled={busy}
            onPress={() =>
              run(async () => {
                await emailCode(bookingId);
                navigation.replace('EnterCode', {bookingId, name});
              })
            }
          />
          <Link label="Done" color={colors.white} onPress={navigation.goBack} />
        </>
      }>
      <Title size={52} color={colors.white} center>
        {`${first(name)} scans\nthis`}
      </Title>
      <View style={styles.qr}>
        {code && !expired && <QRCode value={code.token} size={216} />}
      </View>
      <Txt size={15} weight="semibold" color={colors.lime} center>
        {code && !expired
          ? `New code in ${Math.floor(left / 60)}:${String(left % 60).padStart(
              2,
              '0',
            )}`
          : 'Making a code'}
      </Txt>
    </Screen>
  );
};

export const EnterCodeScreen = ({
  navigation,
  route,
}: ScreenProps<'EnterCode'>) => {
  const {bookingId, name} = route.params;
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState('');
  const {toast, show, busy, run} = useAction();

  const confirm = () =>
    run(
      async () => {
        await verifyCode(bookingId, code);
        navigation.goBack();
      },
      error => {
        const left = error.message.match(/(\d+) attempt/)?.[1];
        setCode('');
        if (left === '0' || /too many/i.test(error.message)) {
          navigation.replace('CodeLocked', {bookingId, name});
          return true;
        }
        if (left && error instanceof ApiError) {
          setWrong(
            `That code is wrong. ${left} ${
              left === '1' ? 'try' : 'tries'
            } left.`,
          );
          return true;
        }
      },
    );

  return (
    <Screen
      color={colors.blue}
      back
      toast={toast}
      footer={
        <Button
          label="Confirm pickup"
          color={colors.lime}
          busy={busy}
          onPress={() =>
            code.length === DIGITS ? confirm() : show('Enter all 6 digits.')
          }
        />
      }>
      <Title size={52} color={colors.white}>
        {`${first(name)}’s\ncode?`}
      </Title>
      <View
        style={styles.digits}
        accessible
        accessibilityLabel={`Code ${code.split('').join(' ')}`}>
        {Array.from({length: DIGITS}, (_, index) => (
          <View key={index} style={styles.digit}>
            <Title size={40}>{code[index] ?? ''}</Title>
          </View>
        ))}
      </View>
      <Txt
        color={colors.white}
        accessibilityLiveRegion="polite"
        style={styles.lead}>
        {wrong || 'Ask for the 6 digits we emailed them.'}
      </Txt>
      <Keypad
        value={code}
        onChange={value => {
          setCode(value);
          setWrong('');
        }}
        max={DIGITS}
      />
    </Screen>
  );
};

export const CodeLockedScreen = ({
  navigation,
  route,
}: ScreenProps<'CodeLocked'>) => {
  const {bookingId, name} = route.params;
  const {toast, busy, run} = useAction();
  return (
    <Message
      color={colors.ink}
      icon="lockBig"
      circle={colors.orange}
      title={'Too many\ntries'}
      body={`Five wrong codes. Send ${first(name)} a new one.`}
      back
      toast={toast}
      busy={busy}
      primary={{
        label: 'Email a new code',
        onPress: () =>
          run(async () => {
            await emailCode(bookingId);
            navigation.replace('EnterCode', {bookingId, name});
          }),
      }}
    />
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  title: {marginBottom: 32},
  rider: {
    height: 84,
    borderRadius: 28,
    marginBottom: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
  },
  in: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  qr: {
    width: 280,
    height: 280,
    borderRadius: 36,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
    backgroundColor: colors.white,
  },
  lead: {marginTop: 20, marginBottom: 16, marginLeft: 4},
  digits: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  digit: {
    width: 50,
    height: 84,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
});
