import React, {useEffect, useRef, useState} from 'react';
import {Modal, StyleSheet, View} from 'react-native';
import MapView, {PROVIDER_GOOGLE} from 'react-native-maps';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {Place, placeAt} from '../services/places';
import {Button, RoundButton} from './Button';
import {Txt} from './Text';
import {colors} from './theme';

// A full screen map. The pin stays in the middle while the map moves under it.
const PinPicker = ({
  start,
  onDone,
  onClose,
}: {
  start: Place;
  onDone: (place: Place) => void;
  onClose: () => void;
}) => {
  const insets = useSafeAreaInsets();
  const [place, setPlace] = useState(start);
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState('');
  const latest = useRef(0);
  // A late answer must not reach a picker that has closed.
  useEffect(() => () => void (latest.current = -1), []);

  const move = async (latitude: number, longitude: number) => {
    const id = ++latest.current;
    setFinding(true);
    setError('');
    try {
      const found = await placeAt(latitude, longitude);
      if (id === latest.current) {
        setPlace(found);
        setFinding(false);
      }
    } catch (caught) {
      if (id === latest.current) {
        setError((caught as Error).message);
        setFinding(false);
      }
    }
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.fill}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={StyleSheet.absoluteFill}
          initialRegion={{
            latitude: start.latitude,
            longitude: start.longitude,
            latitudeDelta: 0.008,
            longitudeDelta: 0.008,
          }}
          toolbarEnabled={false}
          onRegionChangeComplete={(region, details) => {
            if (details?.isGesture) {
              move(region.latitude, region.longitude);
            }
          }}
        />
        <View style={styles.middle} pointerEvents="none">
          <View style={styles.pin}>
            <View style={styles.eye} />
          </View>
        </View>
        <View style={[styles.back, {top: insets.top + 12}]}>
          <RoundButton icon="back" label="Close map" onPress={onClose} />
        </View>
        <View style={[styles.card, {paddingBottom: insets.bottom + 20}]}>
          <Txt size={13} color={colors.muted}>
            Move the map to set the pin
          </Txt>
          <Txt size={18} weight="bold" numberOfLines={1}>
            {finding ? 'Finding this spot…' : place.name}
          </Txt>
          <Txt size={13} color={colors.muted} numberOfLines={2}>
            {error || (finding ? ' ' : place.address)}
          </Txt>
          <Button
            label="Use this spot"
            disabled={finding || !!error}
            onPress={() => onDone(place)}
            style={styles.use}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fill: {flex: 1},
  middle: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pin: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  eye: {width: 14, height: 14, borderRadius: 7, backgroundColor: colors.lime},
  back: {position: 'absolute', left: 20},
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    paddingTop: 20,
    gap: 4,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: colors.white,
  },
  use: {marginTop: 12},
});

export default PinPicker;
