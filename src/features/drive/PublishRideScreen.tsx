import React, {useEffect} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege} from '../../services/account';
import {ApiError} from '../../services/api';
import {metersBetween} from '../../services/location';
import {publishRide} from '../../services/rides';
import {getMyVehicle} from '../../services/vehicles';
import {
  resetOffer,
  toRepeatSchedule,
  updateOffer,
  useOffer,
} from '../../state/offer';
import {Button, Link, RoundButton} from '../../ui/Button';
import Message, {Loading, Problem} from '../../ui/Message';
import Route from '../../ui/Route';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {clock, day, dayPart, money} from '../../utils/words';

const DAYS: [string, number][] = [
  ['M', 1],
  ['T', 2],
  ['W', 3],
  ['T', 4],
  ['F', 5],
  ['S', 6],
];
const DAY_LABELS = [
  '',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
// Roads are longer than a straight line by about this much.
const ROAD_FACTOR = 1.3;

const PublishRideScreen = ({navigation}: ScreenProps<'PublishRide'>) => {
  const offer = useOffer();
  const {toast, show, busy, run} = useAction();
  const {data, error, retry} = useLoad(async () => {
    const [college, car] = await Promise.all([getCollege(), getMyVehicle()]);
    return {college, car};
  });
  const campus = data?.college.campus;
  const {from, to, time, seats, days} = offer;
  useEffect(() => {
    if (campus && !from && !to) {
      updateOffer({to: campus});
    }
  }, [campus, from, to]);

  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const maxSeats = data.car?.noOfSeats ?? 1;
  const price =
    from && to
      ? money(
          (metersBetween(from, to) / 1000) *
            ROAD_FACTOR *
            data.college.riderCostPerKm,
        )
      : undefined;

  const publish = () => {
    if (!from || !to) {
      return show(from ? 'Where does it end?' : 'Where do you start from?');
    }
    if (time.getTime() <= Date.now()) {
      return show('That time has passed. Pick a later one.');
    }
    run(
      async () => {
        const ride = await publishRide({
          pickup: from,
          destination: to,
          departureTime: time.toISOString(),
          offeredSeats: Math.min(seats, maxSeats),
          waypoints: offer.stops,
          repeatSchedule: toRepeatSchedule(offer),
          preferences: {
            quietRide: offer.quiet,
            ac: offer.ac,
            trunkSpace: offer.bags,
          },
          maxDetourMinutes: offer.detour,
        });
        resetOffer();
        navigation.replace('RidePublished', {
          findable: ride.routeGenerationState === 'READY',
        });
      },
      caught => {
        if (caught instanceof ApiError && caught.code === 'RIDE_OFF_CAMPUS') {
          navigation.navigate('OffCampus');
          return true;
        }
      },
    );
  };

  return (
    <Screen
      color={colors.lime}
      back
      tab="none"
      toast={toast}
      right={
        <Title size={22} weight="displayBold" style={styles.heading}>
          Offer a ride
        </Title>
      }
      footer={<Button label="Publish ride" busy={busy} onPress={publish} />}>
      <Route
        from={{
          label: 'Start from',
          value: from?.name ?? 'Where from?',
          onPress: () => navigation.navigate('FindPlace', {field: 'from'}),
        }}
        to={{
          label: 'End at',
          value: to?.name ?? 'Where to?',
          onPress: () => navigation.navigate('FindPlace', {field: 'to'}),
        }}
        onSwap={() => updateOffer({from: to, to: from})}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Leaving at ${clock(time)} ${day(time)}. Change`}
        onPress={() => navigation.navigate('PickTime', {offer: true})}
        style={styles.time}>
        <Title size={104} lines={1} center>
          {clock(time)}
        </Title>
        <Txt size={15} weight="semibold" center>
          {dayPart(time)}
        </Txt>
      </Pressable>
      <View style={styles.between}>
        <View>
          <Txt color={colors.muted}>Seats</Txt>
          <Txt color={colors.muted}>for riders</Txt>
        </View>
        <View style={styles.stepper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fewer seats"
            onPress={() => updateOffer({seats: Math.max(1, seats - 1)})}
            style={styles.minus}>
            <Title size={28}>−</Title>
          </Pressable>
          <Title size={44} center style={styles.seats}>
            {seats}
          </Title>
          <RoundButton
            icon="plus"
            label="More seats"
            iconColor={colors.lime}
            onPress={() =>
              seats < maxSeats
                ? updateOffer({seats: seats + 1})
                : show(`Your car has ${maxSeats} for riders.`)
            }
          />
        </View>
      </View>
      <Txt weight="semibold" style={styles.repeat}>
        Repeat on
      </Txt>
      <View style={styles.days}>
        {DAYS.map(([letter, value]) => {
          const selected = days.includes(value);
          return (
            <Pressable
              key={value}
              accessibilityRole="checkbox"
              accessibilityLabel={DAY_LABELS[value]}
              accessibilityState={{checked: selected}}
              onPress={() =>
                updateOffer({
                  days: selected
                    ? days.filter(item => item !== value)
                    : [...days, value],
                })
              }
              style={[styles.day, selected && styles.dayOn]}>
              <Txt
                size={15}
                weight="bold"
                color={selected ? colors.lime : colors.ink}>
                {letter}
              </Txt>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.last}>
        <Txt weight="semibold" style={styles.price}>
          {price
            ? `Each rider pays about ${price}`
            : 'Riders split the cost of the trip.'}
        </Txt>
        <Link
          label="More options"
          onPress={() => navigation.navigate('RideOptions')}
        />
      </View>
    </Screen>
  );
};

export const OffCampusScreen = ({navigation}: ScreenProps<'OffCampus'>) => {
  const {data} = useLoad(getCollege);
  return (
    <Message
      color={colors.orange}
      icon="pinBig"
      title={'Campus\nrides only'}
      body={`One end of the ride has to be at ${data?.name ?? 'your college'}.`}
      primary={{label: 'Change the route', onPress: navigation.goBack}}
    />
  );
};

export const RidePublishedScreen = ({
  navigation,
  route,
}: ScreenProps<'RidePublished'>) => (
  <Message
    color={colors.blue}
    icon="checkBig"
    circle={colors.lime}
    iconColor={colors.ink}
    title="It’s live."
    titleSize={72}
    body={
      route.params.findable
        ? 'People going your way can now ask for a seat.'
        : 'We are still working out the route. People can ask for a seat once that is done.'
    }
    primary={{
      label: 'Back to driving home',
      onPress: () => navigation.navigate('DriverHome'),
    }}
    secondary={{
      label: 'See requests',
      onPress: () => navigation.replace('RideRequests'),
    }}
  />
);

const styles = StyleSheet.create({
  heading: {flex: 1, marginLeft: 18},
  time: {marginTop: 18},
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    height: 80,
    borderRadius: 24,
    paddingLeft: 24,
    paddingRight: 16,
    backgroundColor: colors.white,
  },
  last: {flexDirection: 'row', alignItems: 'center', marginLeft: 4},
  price: {flex: 1},
  stepper: {flexDirection: 'row', alignItems: 'center'},
  minus: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.field,
  },
  seats: {width: 64},
  repeat: {marginTop: 18, marginBottom: 10, marginLeft: 4},
  days: {flexDirection: 'row', gap: 7, marginBottom: 10},
  day: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  dayOn: {backgroundColor: colors.ink},
});

export default PublishRideScreen;
