import React, {useEffect, useMemo, useRef, useState} from 'react';
import {PanResponder, Pressable, StyleSheet, View} from 'react-native';

import {useIsFocused} from '@react-navigation/native';

import {ScreenProps} from '../../navigation/routes';
import {searchRides} from '../../services/rides';
import {getOffer, updateOffer} from '../../state/offer';
import {getSearchOptions} from '../../state/searchOptions';
import {Button, Pill} from '../../ui/Button';
import Screen, {useToast} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {clock, partOfDay, plural} from '../../utils/words';

const MINUTE = 60000;
const STEP = 5;
// How far to drag for each step.
const STEP_WIDTH = 14;
const TICKS = 25;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// The usual times to and from college, so most rides need no dragging.
const USUAL = [8, 9, 13, 17, 18, 19, 20, 21];

const withDay = (time: Date, date: Date) =>
  new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    time.getHours(),
    time.getMinutes(),
  );

const roundUp = (time: number) =>
  new Date(Math.ceil(time / (STEP * MINUTE)) * STEP * MINUTE);

const PickTimeScreen = ({navigation, route}: ScreenProps<'PickTime'>) => {
  const {params} = route;
  const offering = 'offer' in params;
  const focused = useIsFocused();
  const [time, setTime] = useState(() =>
    offering ? getOffer().time : roundUp(Date.now() + 30 * MINUTE),
  );
  const [count, setCount] = useState<number>();
  const {toast, show} = useToast();
  const days = useMemo(
    () =>
      Array.from({length: 6}, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() + index);
        return date;
      }),
    [],
  );

  // Dragging the ruler moves the time, five minutes at a time.
  const start = useRef(time);
  const current = useRef(time);
  current.current = time;
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, {dx, dy}) =>
        Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 4,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        start.current = current.current;
      },
      onPanResponderMove: (_, {dx}) => move(Math.round(-dx / STEP_WIDTH)),
    }),
  ).current;

  // Stays on the chosen day.
  const move = (steps: number, from = start.current) => {
    const next = new Date(from.getTime() + steps * STEP * MINUTE);
    if (next.getDate() === from.getDate()) {
      setTime(next);
    }
  };

  const morning = time.getHours() < 12;
  const halfDay = (toMorning: boolean) => {
    if (toMorning !== morning) {
      move(((toMorning ? -12 : 12) * 60) / STEP, time);
    }
  };
  const noMorning = !morning && time.getTime() - 12 * 60 * MINUTE <= Date.now();
  const usual = (hour: number) =>
    new Date(time.getFullYear(), time.getMonth(), time.getDate(), hour);

  // Counts the rides once the time has settled.
  useEffect(() => {
    if (offering || !focused) {
      return;
    }
    setCount(undefined);
    let ignore = false;
    const timer = setTimeout(async () => {
      if (time.getTime() <= Date.now()) {
        return;
      }
      try {
        const matches = await searchRides({
          ...params,
          time: time.toISOString(),
          options: getSearchOptions(),
        });
        if (!ignore) {
          setCount(matches.length);
        }
      } catch {
        // The list screen shows what is wrong.
      }
    }, 700);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [time, offering, params, focused]);

  const submit = () => {
    if (time.getTime() <= Date.now()) {
      return show('That time has passed. Pick a later one.');
    }
    if (offering) {
      updateOffer({time});
      navigation.goBack();
    } else {
      navigation.navigate('RideList', {
        search: {
          ...params,
          time: time.toISOString(),
          options: getSearchOptions(),
        },
      });
    }
  };

  // The ruler shows an hour either side of the marker in the middle.
  const firstTick = -(TICKS - 1) / 2;

  return (
    <Screen
      color={colors.orange}
      back
      tab="Rides"
      toast={toast}
      right={
        !offering && (
          <Pill
            label="Options"
            onPress={() =>
              navigation.navigate('SearchOptions', {
                options: getSearchOptions(),
              })
            }
          />
        )
      }
      footer={
        <Button
          label={
            offering
              ? 'Set the time'
              : count
              ? `Show ${plural(count, 'ride')}`
              : 'Show rides'
          }
          onPress={submit}
        />
      }>
      <Title size={34} style={styles.title}>
        Leaving when?
      </Title>
      <View style={styles.days}>
        {days.map((date, index) => {
          const selected = date.getDate() === time.getDate();
          return (
            <Pressable
              key={date.getDate()}
              accessibilityRole="radio"
              accessibilityState={{selected}}
              accessibilityLabel={date.toDateString()}
              onPress={() => setTime(withDay(time, date))}
              style={[styles.day, selected && styles.dayOn]}>
              <Txt
                size={12}
                weight="semibold"
                color={selected ? colors.white : colors.ink}>
                {index === 0
                  ? 'Today'
                  : index === 1
                  ? 'Tmrw'
                  : WEEKDAYS[date.getDay()]}
              </Txt>
              <Title size={22} color={selected ? colors.lime : colors.ink}>
                {date.getDate()}
              </Title>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.usual}>
        {USUAL.map(usual)
          .filter(at => at.getTime() > Date.now())
          .slice(0, 4)
          .map(at => {
            const hour = at.getHours();
            const label = `${hour % 12 || 12} ${hour < 12 ? 'am' : 'pm'}`;
            const selected = at.getTime() === time.getTime();
            return (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{selected}}
                onPress={() => setTime(at)}
                style={[styles.chip, selected && styles.chipOn]}>
                <Txt
                  size={15}
                  weight="semibold"
                  color={selected ? colors.lime : colors.ink}>
                  {label}
                </Txt>
              </Pressable>
            );
          })}
      </View>
      <View {...pan.panHandlers}>
        <Title size={120} center lines={1} style={styles.time}>
          {clock(time)}
        </Title>
        <View style={styles.halves}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="15 minutes earlier"
            onPress={() => move(-15 / STEP, time)}
            style={styles.nudge}>
            <Txt size={15} weight="semibold">
              −15
            </Txt>
          </Pressable>
          {[true, false].map(am => {
            const gone = am && noMorning;
            return (
              <Pressable
                key={String(am)}
                accessibilityRole="radio"
                accessibilityLabel={am ? 'AM' : 'PM'}
                accessibilityState={{selected: am === morning, disabled: gone}}
                disabled={gone}
                onPress={() => halfDay(am)}
                style={[
                  styles.half,
                  am === morning && styles.chipOn,
                  gone && styles.gone,
                ]}>
                <Txt
                  size={15}
                  weight="bold"
                  color={am === morning ? colors.lime : colors.ink}>
                  {am ? 'AM' : 'PM'}
                </Txt>
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="15 minutes later"
            onPress={() => move(15 / STEP, time)}
            style={styles.nudge}>
            <Txt size={15} weight="semibold">
              +15
            </Txt>
          </Pressable>
        </View>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Time"
          accessibilityValue={{text: `${clock(time)} ${partOfDay(time)}`}}
          accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]}
          onAccessibilityAction={({nativeEvent}) =>
            move(nativeEvent.actionName === 'increment' ? 1 : -1, time)
          }
          style={styles.ruler}>
          {Array.from({length: TICKS}, (_, index) => {
            const tick = new Date(
              time.getTime() + (firstTick + index) * STEP * MINUTE,
            );
            const height =
              tick.getMinutes() === 0 ? 44 : tick.getMinutes() % 15 ? 24 : 34;
            return <View key={index} style={[styles.tick, {height}]} />;
          })}
          <View style={styles.marker} />
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {marginLeft: 4, marginBottom: 20},
  days: {flexDirection: 'row', gap: 7},
  day: {
    flex: 1,
    height: 64,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  dayOn: {backgroundColor: colors.ink},
  usual: {flexDirection: 'row', gap: 7, marginTop: 10, minHeight: 42},
  chip: {
    flexGrow: 1,
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  chipOn: {backgroundColor: colors.ink},
  gone: {opacity: 0.35},
  time: {marginTop: 8},
  halves: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nudge: {
    width: 64,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.ink,
  },
  half: {
    width: 72,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  ruler: {
    height: 72,
    marginTop: 10,
    marginHorizontal: -4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  tick: {width: 2, borderRadius: 1, backgroundColor: colors.ink, opacity: 0.55},
  marker: {
    position: 'absolute',
    left: '50%',
    marginLeft: -3,
    width: 6,
    height: 72,
    borderRadius: 3,
    backgroundColor: colors.white,
  },
});

export default PickTimeScreen;
