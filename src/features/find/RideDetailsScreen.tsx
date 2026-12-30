import React from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {requestSeat} from '../../services/rides';
import {formatPlate} from '../../services/vehicles';
import Avatar from '../../ui/Avatar';
import {Button} from '../../ui/Button';
import CarPicture from '../../ui/CarPicture';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {parseDate} from '../../utils/date';
import {clock, first, money, plural, walk} from '../../utils/words';

const RideDetailsScreen = ({navigation, route}: ScreenProps<'RideDetails'>) => {
  const {match, search} = route.params;
  const {toast, busy, run} = useAction();
  const date = parseDate(match.pickupTime);

  const ask = () =>
    run(async () => {
      const {bookingId} = await requestSeat(match, search);
      navigation.replace('RequestSent', {bookingId});
    });

  return (
    <Screen
      color={colors.pink}
      back
      tab="Rides"
      toast={toast}
      right={
        <Title size={22} weight="displayBold" style={styles.heading}>
          Your ride
        </Title>
      }
      footer={
        <Button
          label={`Ask ${first(match.driverName)} for a seat`}
          textColor={colors.lime}
          busy={busy}
          onPress={ask}
        />
      }>
      <View style={styles.ticket}>
        <View style={styles.between}>
          <Title size={76}>{clock(date)}</Title>
          <View>
            <Txt weight="semibold" color={colors.muted}>
              {date.toLocaleDateString('en-IN', {weekday: 'short'})}{' '}
              {date.getDate()}
            </Txt>
            <Txt weight="semibold" color={colors.orange}>
              {plural(match.availableSeats, 'seat')} left
            </Txt>
          </View>
        </View>
        <View style={styles.route}>
          <View style={styles.marks}>
            <View style={styles.dot} />
            <View style={styles.line} />
            <View style={styles.square} />
          </View>
          <View style={styles.stops}>
            <View>
              <Txt size={17} weight="semibold" numberOfLines={1}>
                Near {search.origin.name}
              </Txt>
              <Txt size={13} color={colors.muted}>
                {walk(match.walkToPickupMeters)} for you
              </Txt>
            </View>
            <View>
              <Txt size={17} weight="semibold" numberOfLines={1}>
                {search.destination.name}
              </Txt>
              <Txt size={13} color={colors.muted}>
                About {clock(match.dropTime)}
              </Txt>
            </View>
          </View>
        </View>
        <View style={styles.car}>
          <View style={styles.plate}>
            <Txt size={13} weight="bold">
              {formatPlate(match.vehicle.numberPlate)}
            </Txt>
          </View>
          <CarPicture url={match.vehicle.assetUrl} />
        </View>
        <View style={styles.tear}>
          <View style={[styles.notch, styles.left]} />
          <View style={styles.dashes} />
          <View style={[styles.notch, styles.right]} />
        </View>
        <View style={styles.person}>
          <Avatar name={match.driverName} size={64} />
          <View style={styles.flex}>
            <Title size={20} weight="displayBold" lines={1}>
              {match.driverName}
            </Title>
            <Txt size={13} color={colors.muted}>
              {match.driverRating != null &&
                `${Number(match.driverRating).toFixed(1)} rating · `}
              {match.vehicle.colour} {match.vehicle.carModel}
            </Txt>
          </View>
        </View>
        <View style={styles.between}>
          <View>
            <Txt color={colors.muted}>Your share</Txt>
            <Txt size={13} color={colors.muted} style={styles.cash}>
              Cash or UPI
            </Txt>
          </View>
          <Title size={44}>{money(match.fareEstimate)}</Title>
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  heading: {flex: 1, marginLeft: 18},
  ticket: {
    borderRadius: 32,
    padding: 24,
    paddingTop: 18,
    marginTop: -4,
    backgroundColor: colors.white,
  },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  route: {flexDirection: 'row', gap: 16, marginTop: 14},
  marks: {alignItems: 'center', paddingVertical: 5},
  dot: {width: 14, height: 14, borderRadius: 7, backgroundColor: colors.blue},
  line: {flex: 1, width: 2, backgroundColor: colors.line},
  square: {
    width: 14,
    height: 14,
    marginBottom: 18,
    borderRadius: 3,
    backgroundColor: colors.orange,
  },
  stops: {flex: 1, gap: 22},
  car: {
    height: 84,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  plate: {
    height: 30,
    borderRadius: 6,
    paddingHorizontal: 14,
    justifyContent: 'center',
    backgroundColor: colors.lime,
  },
  tear: {height: 32, marginHorizontal: -24, justifyContent: 'center'},
  dashes: {
    marginHorizontal: 24,
    height: 0,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.off,
  },
  notch: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.pink,
  },
  left: {left: -16},
  right: {right: -16},
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 8,
    marginBottom: 18,
  },
  cash: {marginTop: 10},
});

export default RideDetailsScreen;
