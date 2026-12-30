import React, {useRef, useState} from 'react';
import {Animated, PanResponder, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {Favorite, reorderFavorites} from '../../services/favorites';
import {Button} from '../../ui/Button';
import Icon from '../../ui/Icon';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';

const STEP = 80;

const moved = (items: Favorite[], from: number, to: number) => {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

const ReorderPlacesScreen = ({
  navigation,
  route,
}: ScreenProps<'ReorderPlaces'>) => {
  const [places, setPlaces] = useState(route.params.places);
  const [dragging, setDragging] = useState(false);
  const {toast, busy, run} = useAction();
  const move = (from: number, to: number) =>
    setPlaces(items => moved(items, from, to));
  return (
    <Screen
      color={colors.blue}
      back
      toast={toast}
      scroll={!dragging}
      footer={
        <Button
          label="Save order"
          color={colors.lime}
          busy={busy}
          onPress={() =>
            run(async () => {
              await reorderFavorites(places.map(({favoriteId}) => favoriteId));
              navigation.goBack();
            })
          }
        />
      }>
      <Title size={52} color={colors.white} style={styles.title}>
        {'Drag to\nsort'}
      </Title>
      {places.map((place, index) => (
        <Row
          key={place.favoriteId}
          label={place.label}
          index={index}
          count={places.length}
          onMove={move}
          onDrag={setDragging}
        />
      ))}
    </Screen>
  );
};

const Row = ({
  label,
  index,
  count,
  onMove,
  onDrag,
}: {
  label: string;
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  onDrag: (dragging: boolean) => void;
}) => {
  const [active, setActive] = useState(false);
  const offset = useRef(new Animated.Value(0)).current;
  // Always the newest values, because the responder is made only once.
  const latest = useRef({index, count, onMove, onDrag});
  latest.current = {index, count, onMove, onDrag};
  const start = useRef(0);

  const finish = () => {
    setActive(false);
    latest.current.onDrag(false);
    Animated.spring(offset, {toValue: 0, useNativeDriver: true}).start();
  };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        start.current = latest.current.index;
        setActive(true);
        latest.current.onDrag(true);
      },
      onPanResponderMove: (_, {dy}) => {
        const now = latest.current;
        const target = Math.max(
          0,
          Math.min(now.count - 1, start.current + Math.round(dy / STEP)),
        );
        if (target !== now.index) {
          now.onMove(now.index, target);
        }
        // The row has already moved to its new place, so only add the rest.
        offset.setValue(dy - (target - start.current) * STEP);
      },
      onPanResponderRelease: finish,
      onPanResponderTerminate: finish,
    }),
  ).current;

  return (
    <Animated.View
      style={[
        styles.row,
        active && styles.active,
        {transform: [{translateY: offset}]},
      ]}>
      <Txt size={17} weight="semibold">
        {label}
      </Txt>
      <View
        {...pan.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`Move ${label}`}
        accessibilityActions={[
          {name: 'increment', label: 'Move down'},
          {name: 'decrement', label: 'Move up'},
        ]}
        onAccessibilityAction={({nativeEvent}) => {
          const target =
            index + (nativeEvent.actionName === 'increment' ? 1 : -1);
          if (target >= 0 && target < count) {
            onMove(index, target);
          }
        }}
        style={styles.handle}>
        <Icon name="menu" />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  title: {marginBottom: 36},
  row: {
    height: 68,
    borderRadius: 22,
    marginBottom: STEP - 68,
    paddingLeft: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
  },
  active: {zIndex: 1, elevation: 6},
  handle: {
    width: 72,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ReorderPlacesScreen;
