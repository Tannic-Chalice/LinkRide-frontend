import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege} from '../../services/account';
import {getFavorites, toPlace} from '../../services/favorites';
import {askForLocation, getPosition} from '../../services/location';
import {Place, placeAt} from '../../services/places';
import {
  EVERY_DAY,
  getOffer,
  sameDays,
  updateOffer,
  useOffer,
  WEEKDAYS,
} from '../../state/offer';
import {addRecent, getRecents} from '../../state/recents';
import {Button, Link} from '../../ui/Button';
import {Choices, Field, Stack, ToggleRow} from '../../ui/Fields';
import Icon from '../../ui/Icon';
import PlaceRow from '../../ui/PlaceRow';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import PinPicker from '../../ui/PinPicker';
import {usePlaceSearch} from '../../ui/usePlaceSearch';
import {longDate} from '../../utils/words';

const PATTERNS = ['Daily', 'Weekdays', 'Weekly'] as const;
const LENGTHS = [1, 3, 6] as const;
const DETOURS = [0, 5, 10] as const;

export const RideOptionsScreen = ({navigation}: ScreenProps<'RideOptions'>) => {
  const offer = useOffer();
  const [choosingEnd, setChoosingEnd] = useState(false);
  const weekly = [offer.time.getDay()];
  const patternDays = {
    Daily: EVERY_DAY,
    Weekdays: WEEKDAYS,
    Weekly: weekly,
  };
  const pattern = PATTERNS.find(name =>
    sameDays(offer.days, patternDays[name]),
  );
  return (
    <Screen
      color={colors.white}
      back
      footer={
        <Button
          label="Done"
          textColor={colors.lime}
          onPress={navigation.goBack}
        />
      }>
      <Title size={52} style={styles.title}>
        Extras
      </Title>
      <Stack gap={10}>
        {offer.stops.map((stop, index) => (
          <View key={`${stop.name}${index}`} style={styles.stop}>
            <Txt
              size={16}
              weight="semibold"
              numberOfLines={1}
              style={styles.flex}>
              {stop.name}
            </Txt>
            <Link
              label="Remove"
              onPress={() =>
                updateOffer({
                  stops: offer.stops.filter((_, item) => item !== index),
                })
              }
            />
          </View>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add a stop on the way"
          onPress={() => navigation.navigate('FindPlace', {field: 'stop'})}
          style={styles.stop}>
          <Txt size={16} weight="semibold">
            Add a stop on the way
          </Txt>
          <Icon name="plus" />
        </Pressable>
        <ToggleRow
          label="Quiet ride"
          value={offer.quiet}
          onChange={quiet => updateOffer({quiet})}
        />
        <ToggleRow
          label="AC on"
          value={offer.ac}
          onChange={ac => updateOffer({ac})}
        />
        <ToggleRow
          label="Room for bags"
          value={offer.bags}
          onChange={bags => updateOffer({bags})}
        />
        <Txt weight="semibold" style={styles.label}>
          How far out of your way?
        </Txt>
        <Choices
          options={DETOURS}
          value={offer.detour}
          format={minutes => (minutes ? `${minutes} min` : 'None')}
          onChange={detour => updateOffer({detour})}
        />
        <Txt weight="semibold" style={styles.label}>
          Repeat
        </Txt>
        <Choices
          options={PATTERNS}
          value={pattern}
          onChange={name =>
            // Pressing the chosen one again turns repeating off.
            updateOffer({days: name === pattern ? [] : patternDays[name]})
          }
        />
        <Field
          label="Until"
          grey
          value={longDate(offer.until)}
          onPress={() => setChoosingEnd(!choosingEnd)}
        />
        {choosingEnd && (
          <Choices
            options={LENGTHS}
            value={undefined}
            format={months => (months === 1 ? '1 month' : `${months} months`)}
            onChange={months => {
              const until = new Date();
              until.setMonth(until.getMonth() + months);
              updateOffer({until});
              setChoosingEnd(false);
            }}
          />
        )}
      </Stack>
    </Screen>
  );
};

const TITLES = {
  from: 'Start\nfrom',
  to: 'End\nat',
  stop: 'Stop on\nthe way',
};

export const FindPlaceScreen = ({
  navigation,
  route,
}: ScreenProps<'FindPlace'>) => {
  const {field} = route.params;
  const {query, setQuery, results, error} = usePlaceSearch();
  const [pinning, setPinning] = useState<Place>();
  const {toast, show, run} = useAction();
  // Places to pick without typing. Search still works if these do not load.
  const {data: known = []} = useLoad(async () => {
    const [{campus}, favorites, recents] = await Promise.all([
      getCollege(),
      getFavorites(),
      getRecents(),
    ]);
    const saved = [...favorites.map(toPlace), ...recents];
    return field === 'stop' ? saved : [campus, ...saved];
  });

  const choose = (place: Place) => {
    if (field === 'stop') {
      updateOffer({stops: [...getOffer().stops, place]});
    } else {
      updateOffer({[field]: place});
    }
    addRecent(place);
    navigation.goBack();
  };
  const useMyLocation = () =>
    run(async () => {
      await askForLocation();
      const position = await getPosition();
      if (!position) {
        return show('Turn on location, or type an address instead.');
      }
      choose(await placeAt(position.latitude, position.longitude));
    });

  return (
    <Screen color={colors.lime} back toast={toast}>
      <Title size={48} style={styles.title}>
        {TITLES[field]}
      </Title>
      <Stack>
        <Field
          label="Search"
          placeholder="Type an address"
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
        {!!error && <Txt>{error}</Txt>}
        {!results && field !== 'stop' && (
          <Link
            label="Use my location"
            align="flex-start"
            onPress={useMyLocation}
          />
        )}
        {(results ?? known).map((place, index) => (
          <PlaceRow
            key={`${place.latitude},${place.longitude},${index}`}
            place={place}
            onPress={() => (results ? setPinning(place) : choose(place))}
          />
        ))}
      </Stack>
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
  title: {marginBottom: 28},
  label: {marginTop: 14, marginLeft: 4},
  stop: {
    minHeight: 62,
    borderRadius: 22,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.field,
  },
});
