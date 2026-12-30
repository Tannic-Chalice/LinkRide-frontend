import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {Place} from '../services/places';
import Icon from './Icon';
import {Txt} from './Text';
import {colors} from './theme';

// An address that was found.
const PlaceRow = ({place, onPress}: {place: Place; onPress: () => void}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={place.name}
    onPress={onPress}
    style={styles.row}>
    <Icon name="pin" />
    <View style={styles.words}>
      <Txt size={16} weight="semibold" numberOfLines={1}>
        {place.name}
      </Txt>
      <Txt size={12} color={colors.muted} numberOfLines={1}>
        {place.address}
      </Txt>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    minHeight: 66,
    borderRadius: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
  },
  words: {flex: 1},
});

export default PlaceRow;
