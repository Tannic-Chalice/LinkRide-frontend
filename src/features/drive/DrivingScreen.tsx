import React, {useEffect, useRef, useState} from 'react';
import {Alert, AppState, Linking, StyleSheet} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {
  askForLocation,
  hasLocationPermission,
  Position,
  watchPosition,
} from '../../services/location';
import {
  completeRide,
  markNoShow,
  sendLocation,
  Tracking,
} from '../../services/rides';
import {startSharing, stopSharing} from '../../services/tripSharing';
import {Button, Link, Pill} from '../../ui/Button';
import MapScreen from '../../ui/MapScreen';
import Message, {Loading, Problem} from '../../ui/Message';
import {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useRide} from '../../ui/useRide';
import {first, list, minutesUntil} from '../../utils/words';

const SEND_EVERY_MS = 10000;

const DrivingScreen = ({navigation, route}: ScreenProps<'Driving'>) => {
  const {rideId} = route.params;
  const {data, error, retry} = useRide(rideId);
  const [position, setPosition] = useState<Position>();
  const [tracking, setTracking] = useState<Tracking>();
  const [off, setOff] = useState(false);
  const lastSent = useRef(0);
  const [ended, setEnded] = useState(false);
  const over = ended || (!!data && data.ride.status !== 'IN_PROGRESS');
  const {toast, busy, run} = useAction();

  // Riders follow the car, so send where it is for as long as this screen is
  // open, including underneath another screen or behind Google Maps.
  useEffect(() => {
    if (off || over) {
      return;
    }
    let stop = () => {};
    let left = false;
    (async () => {
      if (!(await hasLocationPermission()) && !(await askForLocation())) {
        return setOff(true);
      }
      if (left) {
        return;
      }
      startSharing();
      const unwatch = watchPosition(
        async next => {
          setPosition(next);
          if (Date.now() - lastSent.current < SEND_EVERY_MS) {
            return;
          }
          lastSent.current = Date.now();
          try {
            setTracking(
              await sendLocation(
                rideId,
                next.latitude,
                next.longitude,
                next.time,
              ),
            );
          } catch {
            // The next position is sent in a few seconds anyway.
          }
        },
        () => setOff(true),
      );
      stop = () => {
        unwatch();
        stopSharing();
      };
    })();
    return () => {
      left = true;
      stop();
    };
  }, [off, over, rideId]);

  // Look again once the driver comes back from the phone's settings.
  useEffect(() => {
    if (!off) {
      return;
    }
    const listener = AppState.addEventListener(
      'change',
      next => next === 'active' && setOff(false),
    );
    return () => listener.remove();
  }, [off]);

  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  if (off) {
    return (
      <Message
        color={colors.ink}
        icon="pinBig"
        circle={colors.lime}
        title={'Location\nis off'}
        body="Riders cannot see where you are until you turn it back on."
        primary={{
          label: 'Turn it on',
          color: colors.lime,
          onPress: async () => {
            if (await hasLocationPermission()) {
              await Linking.sendIntent(
                'android.settings.LOCATION_SOURCE_SETTINGS',
              );
            } else if (await askForLocation()) {
              setOff(false);
            } else {
              await Linking.openSettings();
            }
          },
        }}
      />
    );
  }

  const {ride, riders} = data;
  const aboard = riders.filter(({status}) => status === 'CHECKED_IN');
  const stops = (tracking?.passengerEtas ?? [])
    .map(eta => ({
      ...eta,
      booking: riders.find(({bookingId}) => bookingId === eta.bookingId),
    }))
    .filter(
      ({booking, stop}) =>
        booking && (stop === 'PICKUP') === (booking.status === 'ACCEPTED'),
    )
    .sort((a, b) => a.eta.localeCompare(b.eta));
  const next = stops[0];
  const pickup = next?.stop === 'PICKUP' ? next.booking : undefined;
  const waitingFor = pickup ?? riders.find(({status}) => status === 'ACCEPTED');
  const names = list(aboard.map(({passengerName}) => first(passengerName)));

  const end = () =>
    run(async () => {
      await completeRide(rideId);
      setEnded(true);
      if (aboard.length) {
        navigation.replace('CollectPayment', {rideId});
      } else {
        navigation.navigate('DriverHome');
      }
    });

  // The backend marks everyone who never boarded as a no-show.
  const missing = list(
    riders
      .filter(({status}) => status === 'ACCEPTED')
      .map(({passengerName}) => first(passengerName)),
  );
  const askToEnd = () =>
    missing
      ? Alert.alert(
          'End the ride?',
          `${missing} never boarded and will be marked as a no-show.`,
          [
            {text: 'Keep driving', style: 'cancel'},
            {text: 'End ride', onPress: end},
          ],
        )
      : end();

  return (
    <MapScreen
      color={colors.ink}
      top={526}
      polyline={ride.routePolyline}
      stops={[ride.pickup, ride.destination]}
      car={position}
      next={ride.destination}
      back
      toast={toast}
      right={
        riders.length > 0 && (
          <Pill
            label="Riders"
            onPress={() => navigation.navigate('WhosAboard', {rideId})}
          />
        )
      }>
      <Txt size={15} color={colors.off}>
        {pickup ? 'Next pickup' : 'Next drop'}
      </Txt>
      <Title size={52} color={colors.lime} lines={1} style={styles.title}>
        {pickup
          ? first(pickup.passengerName)
          : next?.booking?.dropLabel ?? ride.destination.name}
      </Title>
      <Txt size={15} color={colors.white}>
        {[next && `${minutesUntil(next.eta)} min`, names && `with ${names}`]
          .filter(Boolean)
          .join(', ') || 'On your own for now'}
      </Txt>
      {waitingFor && (
        <Link
          label={`${first(waitingFor.passengerName)} not there? Mark no-show`}
          color={colors.white}
          onPress={() =>
            navigation.navigate('NoShow', {
              bookingId: waitingFor.bookingId,
              name: waitingFor.passengerName,
              userId: waitingFor.passengerId,
            })
          }
        />
      )}
      <Button
        label="End ride"
        color={colors.orange}
        busy={busy}
        style={styles.end}
        onPress={askToEnd}
      />
      <Link
        label="Report a problem"
        color={colors.white}
        onPress={() =>
          navigation.navigate('Report', {bookingId: riders[0]?.bookingId})
        }
      />
    </MapScreen>
  );
};

export const NoShowScreen = ({navigation, route}: ScreenProps<'NoShow'>) => {
  const {bookingId, name, userId} = route.params;
  const {toast, busy, run} = useAction();
  return (
    <Message
      color={colors.orange}
      person={name}
      personId={userId}
      title={`${first(name)}\nnot here?`}
      back
      body="They are told they missed the ride and their seat is released. This cannot be undone."
      toast={toast}
      busy={busy}
      primary={{
        label: 'Mark as no-show',
        onPress: () =>
          run(async () => {
            await markNoShow(bookingId);
            navigation.goBack();
          }),
      }}
      link={{label: 'Keep waiting', onPress: navigation.goBack}}
    />
  );
};

const styles = StyleSheet.create({
  title: {marginVertical: 4},
  end: {marginTop: 8, marginBottom: 8},
});

export default DrivingScreen;
