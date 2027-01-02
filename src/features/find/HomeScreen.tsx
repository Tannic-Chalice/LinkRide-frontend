import React, {useCallback, useEffect, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege, getProfile, shortName} from '../../services/account';
import {getFavorites, toPlace} from '../../services/favorites';
import {getPosition} from '../../services/location';
import {getUnreadCount} from '../../services/notifications';
import {placeAt} from '../../services/places';
import {
  DEFAULT_OPTIONS,
  Match,
  Search,
  searchRides,
} from '../../services/rides';
import {fetchAhead} from '../../services/screens';
import {setMode} from '../../state/mode';
import BackToTrip from '../../ui/BackToTrip';
import Avatar from '../../ui/Avatar';
import {Button, RoundButton} from '../../ui/Button';
import {Loading, Problem} from '../../ui/Message';
import {ChipRow} from '../../ui/RideRow';
import Icon from '../../ui/Icon';
import RollingTitle from '../../ui/RollingTitle';
import Screen from '../../ui/Screen';
import Segments from '../../ui/Segments';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {
  capitalize,
  clock,
  day,
  dayPart,
  money,
  getThere,
  walk,
} from '../../utils/words';

const HALF_DAY_MINUTES = 720;

// Rides in the next day, to the campus or home from it. There is no search when
// the other end is not known yet.
const loadRides = async (goingHome: boolean) => {
  const [{campus}, favorites] = await Promise.all([
    getCollege(),
    getFavorites(),
  ]);
  const saved = favorites.find(({type}) => type === 'HOME');
  let other = saved && toPlace(saved);
  if (!goingHome) {
    const position = await getPosition();
    if (position) {
      other = await placeAt(position.latitude, position.longitude);
    }
  }
  if (!other) {
    return {rides: []};
  }
  const search: Search = {
    origin: goingHome ? campus : other,
    destination: goingHome ? other : campus,
    time: new Date(Date.now() + HALF_DAY_MINUTES * 60000).toISOString(),
    options: DEFAULT_OPTIONS,
  };
  return {search, rides: await searchRides(search, HALF_DAY_MINUTES)};
};

const HomeScreen = ({navigation}: ScreenProps<'Home'>) => {
  useFocusEffect(useCallback(() => setMode('riding'), []));
  const [goingHome, setGoingHome] = useState(false);
  return (
    <RidesHome
      key={String(goingHome)}
      goingHome={goingHome}
      onSwitch={setGoingHome}
      navigation={navigation}
    />
  );
};

const RidesHome = ({
  goingHome,
  onSwitch,
  navigation,
}: {
  goingHome: boolean;
  onSwitch: (goingHome: boolean) => void;
  navigation: ScreenProps<'Home'>['navigation'];
}) => {
  const {data, error, reload, retry} = useLoad(
    () => loadRides(goingHome),
    undefined,
    goingHome ? 'ridesHome' : 'ridesToCampus',
  );
  const {data: top, fresh} = useLoad(
    async () => {
      const [profile, unread, college] = await Promise.all([
        getProfile(),
        getUnreadCount(),
        getCollege(),
      ]);
      return {profile, unread, college};
    },
    undefined,
    'homeTop',
  );
  useEffect(() => {
    if (fresh) {
      fetchAhead();
    }
  }, [fresh]);
  // Never act on a saved answer: the pause may have ended since.
  const paused = fresh && top?.profile.paused;
  useEffect(() => {
    if (paused) {
      navigation.reset({index: 0, routes: [{name: 'AccountPaused'}]});
    }
  }, [paused, navigation]);

  if (error) {
    return <Problem error={error} onRetry={retry} />;
  }
  if (!data) {
    return <Loading title={'Finding\nseats'} />;
  }

  const color = goingHome ? colors.orange : colors.blue;
  const text = goingHome ? colors.ink : colors.white;
  const lit = goingHome ? colors.ink : colors.lime;
  const quiet = goingHome ? 'rgba(20,18,15,0.12)' : 'rgba(255,255,255,0.16)';
  const {search, rides} = data;
  const [next, ...later] = rides;
  const open = (match: Match) =>
    navigation.navigate('RideDetails', {match, search: search!});
  const detail = (match: Match) =>
    goingHome
      ? match.originName
      : match.meetBy
      ? getThere(match)
      : `${walk(match.walkToPickupMeters)} to pickup`;
  const college = top ? shortName(top.college) : 'college';

  return (
    <Screen color={color} tab="Rides" onRefresh={reload}>
      <BackToTrip />
      <View style={styles.top}>
        <Segments
          options={[`To ${college}`, 'Home']}
          selected={goingHome ? 1 : 0}
          onSelect={index => onSwitch(index === 1)}
          color={quiet}
          selectedColor={lit}
          textColor={text}
        />
        <RoundButton
          icon="bell"
          label="Updates"
          size={44}
          color={quiet}
          iconColor={text}
          dot={!!top?.unread}
          onPress={() => navigation.navigate('Notifications')}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search"
        onPress={() => navigation.navigate('WhereTo', {home: goingHome})}
        style={styles.search}>
        <Icon name="search" />
        <Txt size={16} weight="semibold" color={colors.muted}>
          {goingHome ? 'Going somewhere else?' : 'Coming from somewhere else?'}
        </Txt>
      </Pressable>

      <Txt size={16} color={text} style={styles.lead}>
        {next
          ? `Next ride ${goingHome ? 'home ' : ''}leaves${
              day(next.pickupTime) === 'today'
                ? ''
                : ` ${dayPart(next.pickupTime)}`
            }`
          : search
          ? 'In the next 24 hours'
          : goingHome
          ? 'Going home'
          : `Going to ${college}`}
      </Txt>
      {next ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Next ride at ${clock(
              next.pickupTime,
            )}. Pick another time`}
            onPress={() =>
              navigation.navigate('PickTime', {
                origin: search!.origin,
                destination: search!.destination,
              })
            }>
            <RollingTitle
              value={clock(next.pickupTime)}
              size={160}
              color={lit}
              lines={1}
              style={styles.time}
            />
          </Pressable>
          <View style={styles.person}>
            <Avatar name={next.driverName} size={60} />
            <View style={styles.flex}>
              <Title size={22} weight="displayBold" color={text} lines={1}>
                {next.driverName}
              </Title>
              <Txt size={14} color={text}>
                {goingHome ? `Meet at ${next.originName}` : detail(next)}
              </Txt>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Grab this seat"
            onPress={() => open(next)}
            style={styles.grab}>
            <Txt size={18} weight="bold">
              Grab this seat
            </Txt>
            <View style={styles.price}>
              <Txt size={18} weight="bold" color={colors.lime}>
                {money(next.fareEstimate)}
              </Txt>
            </View>
          </Pressable>
        </>
      ) : (
        <>
          <Title size={84} color={lit} style={styles.empty}>
            {search
              ? 'No rides\nyet'
              : goingHome
              ? 'Where’s\nhome?'
              : 'Where\nare you?'}
          </Title>
          <Button
            label={
              search
                ? 'Pick another time'
                : goingHome
                ? 'Save my home'
                : 'Choose a place'
            }
            color={colors.white}
            onPress={() =>
              search
                ? navigation.navigate('PickTime', {
                    origin: search.origin,
                    destination: search.destination,
                  })
                : goingHome
                ? navigation.navigate('EditPlace')
                : navigation.navigate('WhereTo')
            }
          />
        </>
      )}

      <View style={styles.sheet}>
        <Title size={20} weight="displayBold" style={styles.after}>
          After that
        </Title>
        {later.map((match, index) => (
          <ChipRow
            key={match.rideId}
            chip={clock(match.pickupTime)}
            color={
              [
                goingHome ? colors.blue : colors.orange,
                colors.pink,
                colors.lime,
              ][index % 3]
            }
            title={match.driverName}
            text={[
              goingHome ? match.originName : walk(match.walkToPickupMeters),
              day(match.pickupTime) !== 'today' &&
                capitalize(day(match.pickupTime)),
            ]
              .filter(Boolean)
              .join(' · ')}
            amount={money(match.fareEstimate)}
            onPress={() => open(match)}
          />
        ))}
        {!later.length && (
          <Txt color={colors.muted}>
            {next
              ? 'That is the only one for now.'
              : 'Rides show up here as soon as drivers offer them.'}
          </Txt>
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  search: {
    height: 54,
    borderRadius: 27,
    marginBottom: 24,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
  },
  lead: {marginLeft: 4},
  time: {marginLeft: -4, marginVertical: 2},
  person: {flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8},
  grab: {
    height: 62,
    borderRadius: 31,
    marginTop: 22,
    paddingLeft: 28,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
  },
  price: {
    minWidth: 94,
    height: 46,
    borderRadius: 23,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  empty: {marginTop: 14, marginBottom: 34},
  sheet: {
    flexGrow: 1,
    marginHorizontal: -20,
    marginTop: 26,
    marginBottom: -106,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 112,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    backgroundColor: colors.white,
  },
  after: {marginLeft: 4, marginBottom: 14},
});

export default HomeScreen;
