import React, {useRef, useState} from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {
  AppNotification,
  archiveNotification,
  getNotifications,
  getPreferences,
  markAllRead,
  markRead,
  NotificationCategory,
  savePreferences,
} from '../../services/notifications';
import {getBooking} from '../../services/rides';
import {getAuthData} from '../../services/storage';
import {getMyVehicle} from '../../services/vehicles';
import {openCar} from '../../state/offer';
import {Button, Link, RoundButton} from '../../ui/Button';
import {Stack, ToggleRow} from '../../ui/Fields';
import Icon, {IconName} from '../../ui/Icon';
import Message, {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {openBooking} from '../../utils/booking';
import {ago} from '../../utils/words';

const ICONS: Record<NotificationCategory, IconName> = {
  BOOKING: 'check',
  RIDE: 'rides',
  BOARDING: 'rides',
  SYSTEM: 'bell',
  COMMUNITY: 'bell',
  SOCIAL: 'user',
};

const NotificationsScreen = ({navigation}: ScreenProps<'Notifications'>) => {
  const {data, setData, error, reload, retry} = useLoad(
    getNotifications,
    undefined,
    'notifications',
  );
  const {toast, run} = useAction();
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  if (!data.length) {
    return (
      <Message
        color={colors.lime}
        icon="checkBig"
        title={'All\ncaught up'}
        body="Nothing new right now."
        primary={{label: 'Back to home', onPress: navigation.popToTop}}
        link={{
          label: 'What buzzes you',
          onPress: () => navigation.navigate('NotificationSettings'),
        }}
      />
    );
  }

  const open = (item: AppNotification) =>
    run(async () => {
      if (item.unread) {
        await markRead(item.id);
        reload();
      }
      if (item.entityType === 'VEHICLE') {
        const car = await getMyVehicle();
        if (car?.reviewStatus === 'APPROVED') {
          navigation.navigate('DriverHome');
        } else {
          openCar(navigation, car);
        }
      } else if (item.entityType === 'BOOKING' && item.entityId) {
        const [booking, auth] = await Promise.all([
          getBooking(item.entityId),
          getAuthData(),
        ]);
        if (booking.passengerId === auth?.user?.id) {
          openBooking(navigation, booking);
        } else if (booking.status === 'PENDING') {
          navigation.navigate('RideRequests');
        } else if (booking.status === 'COMPLETED') {
          navigation.navigate('CollectPayment', {rideId: booking.rideId});
        } else {
          navigation.navigate('TripDetails', {rideId: booking.rideId});
        }
      }
    });

  const archive = (id: string) =>
    run(async () => {
      await archiveNotification(id);
      setData(data.filter(item => item.id !== id));
    });

  return (
    <Screen
      color={colors.pink}
      back
      toast={toast}
      onRefresh={reload}
      right={
        <RoundButton
          icon="sliders"
          label="What buzzes you"
          color={colors.white}
          onPress={() => navigation.navigate('NotificationSettings')}
        />
      }>
      <Title size={56}>Updates</Title>
      <Link
        label="Mark all read"
        align="flex-end"
        onPress={() =>
          run(async () => {
            await markAllRead();
            await reload();
          })
        }
      />
      {data.map(item => (
        <Row
          key={item.id}
          item={item}
          onOpen={() => open(item)}
          onArchive={() => archive(item.id)}
        />
      ))}
    </Screen>
  );
};

const ARCHIVE_WIDTH = 120;

// Swipe a row to the left to archive it.
const Row = ({
  item,
  onOpen,
  onArchive,
}: {
  item: AppNotification;
  onOpen: () => void;
  onArchive: () => void;
}) => {
  const offset = useRef(new Animated.Value(0)).current;
  const open = useRef(false);
  const settle = (next: boolean) => {
    open.current = next;
    Animated.spring(offset, {
      toValue: next ? -ARCHIVE_WIDTH : 0,
      bounciness: 0,
      useNativeDriver: true,
    }).start();
  };
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, {dx, dy}) =>
        Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, {dx}) =>
        offset.setValue(
          Math.max(
            -ARCHIVE_WIDTH,
            Math.min(0, dx - (open.current ? ARCHIVE_WIDTH : 0)),
          ),
        ),
      onPanResponderRelease: (_, {dx}) =>
        settle(open.current ? dx < 30 : dx < -40),
      onPanResponderTerminate: () => settle(false),
    }),
  ).current;

  const admin = item.category === 'SYSTEM' || item.category === 'COMMUNITY';
  return (
    <View style={styles.row} {...pan.panHandlers}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.title}. ${item.body}`}
        accessibilityActions={[{name: 'archive', label: 'Archive'}]}
        onAccessibilityAction={onArchive}
        onPress={onOpen}
        style={styles.card}>
        <View
          style={[
            styles.icon,
            {backgroundColor: admin ? colors.orange : colors.lime},
          ]}>
          <Icon name={ICONS[item.category] ?? 'bell'} />
        </View>
        <View style={styles.words}>
          <Txt size={15} weight="semibold" numberOfLines={1}>
            {item.title}
          </Txt>
          <Txt size={13} color={colors.muted} numberOfLines={2}>
            {item.body}
          </Txt>
        </View>
        <View style={styles.when}>
          <Txt size={12} color={colors.muted}>
            {ago(item.date)}
          </Txt>
          {item.unread && <View style={styles.unread} />}
        </View>
      </Pressable>
      <Animated.View
        style={[styles.archive, {transform: [{translateX: offset}]}]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Archive ${item.title}`}
          onPress={onArchive}
          style={styles.archiveButton}>
          <Txt weight="bold" color={colors.lime}>
            Archive
          </Txt>
        </Pressable>
      </Animated.View>
    </View>
  );
};

const CATEGORIES: [NotificationCategory, string][] = [
  ['BOOKING', 'Bookings'],
  ['RIDE', 'Rides'],
  ['BOARDING', 'Boarding'],
  ['SYSTEM', 'System'],
  ['COMMUNITY', 'College'],
  ['SOCIAL', 'Social'],
];

export const NotificationSettingsScreen = ({
  navigation,
}: ScreenProps<'NotificationSettings'>) => {
  const {data, error, retry} = useLoad(getPreferences);
  const [changes, setChanges] = useState<
    Partial<Record<NotificationCategory, boolean>>
  >({});
  const {toast, busy, run} = useAction();
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const save = () =>
    run(async () => {
      const updates = CATEGORIES.flatMap(([category]) => {
        const pushEnabled = changes[category];
        return pushEnabled === undefined ? [] : [{category, pushEnabled}];
      });
      if (updates.length) {
        await savePreferences(updates);
      }
      navigation.goBack();
    });
  return (
    <Screen
      color={colors.white}
      back
      toast={toast}
      footer={
        <Button
          label="Done"
          textColor={colors.lime}
          busy={busy}
          onPress={save}
        />
      }>
      <Title size={46}>{'What buzzes\nyou'}</Title>
      <Txt color={colors.muted} style={styles.lead}>
        Everything still shows up in Updates.
      </Txt>
      <Stack gap={10}>
        {CATEGORIES.map(([category, label]) => (
          <ToggleRow
            key={category}
            label={label}
            value={
              changes[category] ??
              data.find(item => item.category === category)?.pushEnabled ??
              true
            }
            onChange={value => setChanges({...changes, [category]: value})}
          />
        ))}
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: {
    marginTop: 10,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.white,
  },
  card: {
    minHeight: 82,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: {flex: 1, gap: 2},
  when: {alignSelf: 'flex-start', alignItems: 'flex-end', gap: 8},
  unread: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.blue,
  },
  archive: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: -ARCHIVE_WIDTH,
    width: ARCHIVE_WIDTH,
    borderRadius: 24,
    backgroundColor: colors.ink,
  },
  archiveButton: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  lead: {marginTop: 18, marginBottom: 20},
});

export default NotificationsScreen;
