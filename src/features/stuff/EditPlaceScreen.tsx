import React, {useRef, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import MapView, {PROVIDER_GOOGLE} from 'react-native-maps';

import {ScreenProps} from '../../navigation/routes';
import {getCollege} from '../../services/account';
import {saveFavorite, toPlace} from '../../services/favorites';
import {getPosition} from '../../services/location';
import {Place, placeAt} from '../../services/places';
import {Button, Link} from '../../ui/Button';
import {Field, Stack} from '../../ui/Fields';
import PlaceRow from '../../ui/PlaceRow';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {usePlaceSearch} from '../../ui/usePlaceSearch';

// Adds a saved place, or edits the one it is opened with.
const EditPlaceScreen = ({navigation, route}: ScreenProps<'EditPlace'>) => {
  const saved = route.params?.place;
  const [label, setLabel] = useState(saved?.label ?? '');
  const [place, setPlace] = useState<Place | undefined>(
    saved && toPlace(saved),
  );
  const [address, setAddress] = useState(saved?.address ?? '');
  const [map, setMap] = useState<{latitude: number; longitude: number}>();
  const search = usePlaceSearch();
  const {toast, show, busy, run} = useAction();
  const lookup = useRef(0);

  const choose = (chosen: Place) => {
    setPlace(chosen);
    setAddress(chosen.address);
    search.setQuery('');
    setMap(undefined);
  };

  const openMap = async () => {
    const start = place ?? (await getPosition()) ?? (await getCollege()).campus;
    setMap({latitude: start.latitude, longitude: start.longitude});
    if (!place) {
      await drop(start.latitude, start.longitude);
    }
  };

  // The pin stays in the middle while the map moves under it.
  const drop = async (latitude: number, longitude: number) => {
    const id = ++lookup.current;
    try {
      const found = await placeAt(latitude, longitude);
      if (id === lookup.current) {
        setPlace(found);
        setAddress(found.address);
      }
    } catch (error) {
      show(error);
    }
  };

  const save = () => {
    if (!label.trim()) {
      return show('Give the place a name.');
    }
    if (!place) {
      return show('Pick an address from the list, or drop the pin.');
    }
    run(async () => {
      await saveFavorite(label, place, saved?.favoriteId);
      navigation.goBack();
    });
  };

  return (
    <Screen
      color={colors.lime}
      back
      toast={toast}
      footer={
        <>
          <Button label="Save place" busy={busy} onPress={save} />
          {saved && (
            <Link
              label="Delete this place"
              color="#C93400"
              onPress={() => navigation.navigate('DeletePlace', {place: saved})}
            />
          )}
        </>
      }>
      <Title size={48} style={styles.title}>
        {saved ? 'Edit place' : 'Add a place'}
      </Title>
      <Stack>
        <Field
          label="Name"
          placeholder="e.g. Home"
          value={label}
          onChangeText={setLabel}
          maxLength={60}
        />
        <Field
          label="Address"
          placeholder="Search an address"
          value={address}
          onChangeText={text => {
            setAddress(text);
            setPlace(undefined);
            search.setQuery(text);
          }}
          maxLength={300}
        />
        {!!search.error && <Txt>{search.error}</Txt>}
        {search.results?.map(result => (
          <PlaceRow
            key={`${result.latitude},${result.longitude}`}
            place={result}
            onPress={() => choose(result)}
          />
        ))}
        {map ? (
          <View style={[styles.tile, styles.map]}>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={StyleSheet.absoluteFill}
              initialRegion={{
                ...map,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              toolbarEnabled={false}
              onRegionChangeComplete={(region, details) =>
                details?.isGesture && drop(region.latitude, region.longitude)
              }
            />
            <View style={styles.pin} pointerEvents="none">
              <View style={styles.eye} />
            </View>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Drop the pin on the map"
            onPress={() => run(openMap)}
            style={styles.tile}>
            <View style={styles.pin}>
              <View style={styles.eye} />
            </View>
            <Txt size={13} weight="semibold">
              Drop the pin on the map
            </Txt>
          </Pressable>
        )}
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {marginBottom: 40},
  tile: {
    height: 170,
    borderRadius: 28,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  map: {height: 280},
  pin: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  eye: {width: 16, height: 16, borderRadius: 8, backgroundColor: colors.lime},
});

export default EditPlaceScreen;
