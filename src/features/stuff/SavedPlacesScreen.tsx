import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {
  deleteFavorite,
  getFavorites,
  MAX_FAVORITES,
} from '../../services/favorites';
import {Button, Pill} from '../../ui/Button';
import Icon from '../../ui/Icon';
import Message, {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors, textOn} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';

const ROW_COLORS = [colors.blue, colors.orange, colors.pink];

const SavedPlacesScreen = ({navigation}: ScreenProps<'SavedPlaces'>) => {
  const {
    data: places,
    error,
    reload,
    retry,
  } = useLoad(getFavorites, undefined, 'places');
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!places) {
    return <Loading />;
  }
  return (
    <Screen
      color={colors.lime}
      back
      onRefresh={reload}
      right={
        places.length > 1 && (
          <Pill
            label="Reorder"
            onPress={() => navigation.navigate('ReorderPlaces', {places})}
          />
        )
      }
      footer={
        <Button
          label="Add a place"
          onPress={() =>
            places.length < MAX_FAVORITES
              ? navigation.navigate('EditPlace')
              : navigation.navigate('PlacesFull')
          }
        />
      }>
      <Title size={60} style={styles.title}>
        {'Saved\nplaces'}
      </Title>
      {places.map((place, index) => {
        const color = ROW_COLORS[index % ROW_COLORS.length];
        const text = textOn(color);
        return (
          <Pressable
            key={place.favoriteId}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${place.label}`}
            onPress={() => navigation.navigate('EditPlace', {place})}
            style={[styles.row, {backgroundColor: color}]}>
            <Icon name="pin" color={text} />
            <View style={styles.flex}>
              <Title size={26} weight="displayBold" color={text} lines={1}>
                {place.label}
              </Title>
              <Txt size={13} color={text} numberOfLines={1}>
                {place.address}
              </Txt>
            </View>
            <Txt size={14} weight="bold" color={text}>
              Edit
            </Txt>
          </Pressable>
        );
      })}
      {!places.length && (
        <Txt size={16}>
          Save the places you go to most. The one called Home is used for rides
          home.
        </Txt>
      )}
    </Screen>
  );
};

export const PlacesFullScreen = ({navigation}: ScreenProps<'PlacesFull'>) => (
  <Message
    color={colors.pink}
    icon="pinBig"
    title={`${MAX_FAVORITES} is the\nlimit`}
    body="Delete a saved place to add another."
    primary={{label: 'See my places', onPress: navigation.goBack}}
  />
);

export const DeletePlaceScreen = ({
  navigation,
  route,
}: ScreenProps<'DeletePlace'>) => {
  const {favoriteId, label} = route.params.place;
  const {toast, busy, run} = useAction();
  return (
    <Message
      color={colors.orange}
      icon="xBig"
      action={false}
      title={`Delete\n${label}?`}
      body="You can add it again later."
      toast={toast}
      busy={busy}
      primary={{
        label: 'Delete',
        onPress: () =>
          run(async () => {
            await deleteFavorite(favoriteId);
            navigation.navigate('SavedPlaces');
          }),
      }}
      link={{label: 'Keep it', onPress: navigation.goBack}}
    />
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  title: {marginBottom: 28},
  row: {
    height: 100,
    borderRadius: 28,
    marginBottom: 12,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
});

export default SavedPlacesScreen;
