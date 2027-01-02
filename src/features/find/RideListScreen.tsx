import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege} from '../../services/account';
import {metersBetween} from '../../services/location';
import {searchRides} from '../../services/rides';
import {openOfferRide} from '../../state/offer';
import Avatar from '../../ui/Avatar';
import {Button} from '../../ui/Button';
import {Rise} from '../../ui/Enter';
import Icon from '../../ui/Icon';
import {Loading, Problem} from '../../ui/Message';
import Screen from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {CARD_COLORS, colors, textOn} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {clock, day, getThere, money, plural} from '../../utils/words';

const RideListScreen = ({navigation, route}: ScreenProps<'RideList'>) => {
  const {search} = route.params;
  const {data, error, reload, retry} = useLoad(async () => {
    const [matches, {name, campus}] = await Promise.all([
      searchRides(search),
      getCollege(),
    ]);
    const toCampus = metersBetween(search.destination, campus) < 1500;
    return {matches, to: toCampus ? name : search.destination.name};
  });

  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading title={'Finding\nseats'} />;
  }

  if (!data.matches.length) {
    return (
      <Screen
        color={colors.pink}
        back
        tab="Rides"
        footer={
          <>
            <Button label="Change the time" onPress={navigation.goBack} />
            <Button
              label="Offer a ride"
              color={colors.white}
              onPress={() => openOfferRide(navigation)}
            />
          </>
        }>
        <View style={styles.none}>
          <View style={styles.circle}>
            <Icon name="ridesBig" color={colors.pink} />
          </View>
          <Title size={46} center style={styles.noneTitle}>
            {'Nothing at\nthat time'}
          </Title>
          <Txt size={15} center style={styles.noneText}>
            Try another time, or offer your own seats and let others join you.
          </Txt>
        </View>
      </Screen>
    );
  }

  return (
    <Screen color={colors.white} back tab="Rides" onRefresh={reload}>
      <Title size={64} lines={1}>
        {plural(data.matches.length, 'ride')}
      </Title>
      <Txt size={15} color={colors.muted} style={styles.lead}>
        To {data.to}, around {clock(search.time)} {day(search.time)}
      </Txt>
      {data.matches.map((match, index) => {
        const color = CARD_COLORS[index % CARD_COLORS.length];
        const text = textOn(color);
        return (
          <Rise key={match.rideId} delay={Math.min(index, 6) * 90}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${clock(match.pickupTime)}, ${
                match.driverName
              }, ${money(match.fareEstimate)}`}
              onPress={() =>
                navigation.navigate('RideDetails', {match, search})
              }
              style={[styles.card, {backgroundColor: color}]}>
              <View style={styles.cardTop}>
                <Title size={40} color={text}>
                  {clock(match.pickupTime)}
                </Title>
                <Title size={26} color={text}>
                  {money(match.fareEstimate)}
                </Title>
              </View>
              <View style={styles.person}>
                <Avatar name={match.driverName} size={34} />
                <View>
                  <Txt size={14} weight="semibold" color={text}>
                    {match.driverName}
                  </Txt>
                  <Txt size={12} color={text}>
                    {getThere(match)} · {plural(match.availableSeats, 'seat')}
                    {match.reachTime && ` · Reach ${clock(match.reachTime)}`}
                    {match.further && ' · Further than usual'}
                  </Txt>
                </View>
              </View>
            </Pressable>
          </Rise>
        );
      })}
    </Screen>
  );
};

const styles = StyleSheet.create({
  none: {alignItems: 'center', paddingTop: 24},
  circle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  noneTitle: {marginTop: 48},
  noneText: {marginTop: 22, maxWidth: 280},
  lead: {marginTop: 10, marginBottom: 20, marginLeft: 4},
  card: {
    minHeight: 110,
    borderRadius: 28,
    marginBottom: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  person: {flexDirection: 'row', alignItems: 'center', gap: 10},
});

export default RideListScreen;
