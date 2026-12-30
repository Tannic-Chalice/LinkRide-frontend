import React, {useEffect, useRef, useState} from 'react';
import {Linking, PermissionsAndroid, StyleSheet, View} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
import {Camera} from 'react-native-camera-kit';

import {ScreenProps} from '../../navigation/routes';
import {checkIn, emailCode} from '../../services/rides';
import {Button, Link} from '../../ui/Button';
import Message from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useBooking} from '../../ui/useBooking';

const CAMERA = PermissionsAndroid.PERMISSIONS.CAMERA;
const CORNERS = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as const;

const ScanCodeScreen = ({navigation, route}: ScreenProps<'ScanCode'>) => {
  const {bookingId, driver} = route.params;
  const [allowed, setAllowed] = useState<boolean>();
  const focused = useIsFocused();
  const {toast, busy, run} = useAction();
  // The camera keeps reporting the same code, so send each one only once.
  const lastCode = useRef('');

  const boarded = () => navigation.replace('CheckedIn', {bookingId, driver});

  // The driver may check the rider in with the emailed code meanwhile.
  useBooking(bookingId, ['ACCEPTED'], ({status}) => {
    if (status === 'CHECKED_IN') {
      boarded();
    }
    return status === 'CHECKED_IN';
  });

  const ask = async () =>
    setAllowed(
      (await PermissionsAndroid.request(CAMERA)) ===
        PermissionsAndroid.RESULTS.GRANTED,
    );
  useEffect(() => {
    ask();
  }, []);

  const scan = (code: string) => {
    if (busy || code === lastCode.current) {
      return;
    }
    lastCode.current = code;
    run(async () => {
      await checkIn(code);
      boarded();
    });
  };

  return (
    <Screen
      color={colors.ink}
      back
      toast={toast}
      footer={
        <>
          {allowed === false && (
            <Button
              label="Allow the camera"
              color={colors.lime}
              onPress={async () => {
                await ask();
                if (!(await PermissionsAndroid.check(CAMERA))) {
                  Linking.openSettings();
                }
              }}
            />
          )}
          <Link
            label="Camera trouble? Get a code by email"
            color={colors.white}
            onPress={() =>
              run(async () => {
                await emailCode(bookingId);
                navigation.navigate('CodeEmailed');
              })
            }
          />
        </>
      }>
      <Title size={40} color={colors.white} center>
        {'Scan the\ndriver’s code'}
      </Title>
      <View style={styles.frame}>
        {allowed && focused && (
          <Camera
            style={styles.camera}
            scanBarcode
            onReadCode={({nativeEvent}) => scan(nativeEvent.codeStringValue)}
          />
        )}
        {CORNERS.map(corner => (
          <View key={corner} style={[styles.corner, styles[corner]]} />
        ))}
        <View style={styles.beam} />
      </View>
      <Txt color={colors.white} center>
        Point your camera at {driver}’s phone
      </Txt>
    </Screen>
  );
};

export const CodeEmailedScreen = ({navigation}: ScreenProps<'CodeEmailed'>) => (
  <Message
    color={colors.orange}
    icon="lockBig"
    title={'Check your\nemail'}
    body="We sent you a 6 digit code. Read it out to your driver."
    primary={{label: 'Done', onPress: navigation.goBack}}
  />
);

export const CheckedInScreen = ({
  navigation,
  route,
}: ScreenProps<'CheckedIn'>) => {
  const {bookingId, driver} = route.params;
  return (
    <Message
      color={colors.lime}
      icon="checkBig"
      title={'You’re\nchecked in'}
      body={`${driver} knows you are in the car.`}
      primary={{
        label: 'Start tracking',
        onPress: () => navigation.replace('InRide', {bookingId}),
      }}
    />
  );
};

const LINE = 7;

const styles = StyleSheet.create({
  frame: {
    width: 260,
    height: 260,
    alignSelf: 'center',
    marginTop: 44,
    marginBottom: 32,
    justifyContent: 'center',
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#2B2926',
  },
  camera: {...StyleSheet.absoluteFillObject},
  corner: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderColor: colors.lime,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: LINE,
    borderLeftWidth: LINE,
    borderTopLeftRadius: 18,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: LINE,
    borderRightWidth: LINE,
    borderTopRightRadius: 18,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: LINE,
    borderLeftWidth: LINE,
    borderBottomLeftRadius: 18,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: LINE,
    borderRightWidth: LINE,
    borderBottomRightRadius: 18,
  },
  beam: {height: 3, marginHorizontal: 20, backgroundColor: colors.lime},
});

export default ScanCodeScreen;
