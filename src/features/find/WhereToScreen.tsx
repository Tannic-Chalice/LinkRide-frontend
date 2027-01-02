import React, {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege} from '../../services/account';
import {getFavorites, toPlace} from '../../services/favorites';
import {askForLocation, getPosition} from '../../services/location';
import {Place, placeAt} from '../../services/places';
import {addRecent, getRecents} from '../../state/recents';
import {Field} from '../../ui/Fields';
import Icon, {IconName} from '../../ui/Icon';
import PinPicker from '../../ui/PinPicker';
import {Loading, Problem} from '../../ui/Message';
import Route from '../../ui/Route';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {CARD_COLORS, colors, textOn} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {usePlaceSearch} from '../../ui/usePlaceSearch';

// One end of every ride is the campus, so only the other end is chosen here.
const WhereToScreen = ({navigation, route}: ScreenProps<'WhereTo'>) => {
  const [goingHome, setGoingHome] = useState(!!route.params?.home);
  const [typing, setTyping] = useState(false);
  // The place shown on the map, before it is used.
  const [pinning, setPinning] = useState<Place>();
  const {query, setQuery, results, error: searchError} = usePlaceSearch();
  const {toast, show, run} = useAction();
  const {data, error, retry} = useLoad(async () => {
    const [{campus}, favorites, recents] = await Promise.all([
      getCollege(),
      getFavorites(),
      getRecents(),
    ]);
    return {campus, favorites, recents};
  });

  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const {campus, favorites, recents} = data;

  const choose = async (place: Place) => {
    await addRecent(place);
    navigation.navigate('PickTime', {
      origin: goingHome ? campus : place,
      destination: goingHome ? place : campus,
    });
  };

  const useMyLocation = () =>
    run(async () => {
      await askForLocation();
      const position = await getPosition();
      if (!position) {
        return show('Turn on location, or type an address instead.');
      }
      await choose(await placeAt(position.latitude, position.longitude));
    });

  const openMap = () =>
    run(async () => {
      const position = await getPosition();
      setPinning(
        position
          ? await placeAt(position.latitude, position.longitude)
          : campus,
      );
    });

  const row = (
    place: Place,
    icon: IconName,
    onPress: (chosen: Place) => void = choose,
  ) => (
    <Pressable
      key={`${place.name}${place.address}`}
      accessibilityRole="button"
      accessibilityLabel={place.name}
      onPress={() => onPress(place)}
      style={styles.row}>
      <View style={styles.rowIcon}>
        <Icon name={icon} />
      </View>
      <View style={styles.flex}>
        <Txt size={16} weight="semibold" numberOfLines={1}>
          {place.name}
        </Txt>
        <Txt size={13} color={colors.muted} numberOfLines={1}>
          {place.address}
        </Txt>
      </View>
    </Pressable>
  );

  const other = {
    label: goingHome ? 'To' : 'From',
    value: goingHome ? 'Where do you go?' : 'Where are you?',
    onPress: () => setTyping(true),
  };
  const college = {label: goingHome ? 'From' : 'To', value: campus.name};

  return (
    <Screen color={colors.lime} back tab="Rides" toast={toast}>
      <Title size={84} style={styles.title}>
        {'Where\nto?'}
      </Title>
      {typing ? (
        <Field
          label={other.label}
          placeholder="Type an address"
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
      ) : (
        <Route
          from={goingHome ? college : other}
          to={goingHome ? other : college}
          onSwap={() => setGoingHome(!goingHome)}
        />
      )}
      {!typing && favorites.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tiles}
          contentContainerStyle={styles.tilesContent}>
          {favorites.map((favorite, index) => {
            const color = CARD_COLORS[index % 3];
            return (
              <Pressable
                key={favorite.favoriteId}
                accessibilityRole="button"
                accessibilityLabel={favorite.label}
                onPress={() => choose(toPlace(favorite))}
                style={[styles.tile, {backgroundColor: color}]}>
                <Icon name="pin" color={textOn(color)} />
                <Txt
                  size={16}
                  weight="bold"
                  color={textOn(color)}
                  numberOfLines={1}>
                  {favorite.label}
                </Txt>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      <View style={styles.sheet}>
        {results ? (
          results.map(place => row(place, 'pin', setPinning))
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Use my location"
              onPress={useMyLocation}
              style={styles.row}>
              <View style={styles.rowIcon}>
                <Icon name="pin" />
              </View>
              <Txt size={16} weight="semibold">
                Use my location
              </Txt>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose on the map"
              onPress={openMap}
              style={styles.row}>
              <View style={styles.rowIcon}>
                <Icon name="search" />
              </View>
              <Txt size={16} weight="semibold">
                Choose on the map
              </Txt>
            </Pressable>
            {recents.map(place => row(place, 'trips'))}
          </>
        )}
        {!!searchError && <Txt color={colors.muted}>{searchError}</Txt>}
      </View>
      {pinning && (
        <PinPicker
          start={pinning}
          onClose={() => setPinning(undefined)}
          onDone={place => {
            setPinning(undefined);
            choose(place);
          }}
        />
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  title: {marginBottom: 26},
  tiles: {marginHorizontal: -20, marginTop: 20, flexGrow: 0},
  tilesContent: {paddingHorizontal: 20, gap: 10},
  tile: {
    width: 110,
    height: 84,
    borderRadius: 24,
    padding: 15,
    justifyContent: 'space-between',
  },
  sheet: {
    flexGrow: 1,
    marginHorizontal: -20,
    marginTop: 24,
    marginBottom: -106,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 112,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    backgroundColor: colors.white,
  },
  row: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.field,
  },
});

export default WhereToScreen;
