import React, {useCallback, useState} from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {StandInIcon} from '../../components/StandInIcons';
import WhiteScreen from '../../components/WhiteScreen';
import {RootStackParamList} from '../../navigation/types';
import {
  AppNotification,
  getNotifications,
  markAllRead,
  markRead,
} from '../../services/notifications';
import {colors, fonts} from '../../theme';
import {formatDateTime} from '../../utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

// The design only has the empty state.
export default function NotificationsScreen({navigation}: Props) {
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getNotifications()
        .then(result => {
          if (active) {
            setItems(result);
            setError('');
          }
        })
        .catch(e => active && setError(e.message));
      return () => {
        active = false;
      };
    }, []),
  );

  // Marks one notification as read, or all of them without an id.
  const handleRead = async (id?: string) => {
    try {
      await (id ? markRead(id) : markAllRead());
      setItems(
        current =>
          current?.map(item =>
            !id || item.id === id ? {...item, unread: false} : item,
          ) ?? null,
      );
    } catch (e: any) {
      Alert.alert('Could not mark as read', e.message);
    }
  };

  return (
    <WhiteScreen title="Notifications" onBack={navigation.goBack}>
      {error !== '' && <Text style={styles.error}>{error}</Text>}
      {items?.some(({unread}) => unread) && error === '' && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Mark all as read"
          hitSlop={10}
          style={styles.readAll}
          onPress={() => handleRead()}>
          <Text style={styles.readAllText}>Mark all as read</Text>
        </TouchableOpacity>
      )}
      {items !== null && items.length > 0 && error === '' && (
        <FlatList
          data={items}
          keyExtractor={({id}) => id}
          renderItem={({item}) => (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`${item.unread ? 'Unread: ' : ''}${
                item.title
              }`}
              disabled={!item.unread}
              style={[styles.item, item.unread && styles.unread]}
              onPress={() => handleRead(item.id)}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemBody}>{item.body}</Text>
              <Text style={styles.itemDate}>{formatDateTime(item.date)}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.list}
        />
      )}
      {items?.length === 0 && error === '' && (
        <View style={styles.empty}>
          <StandInIcon name="message" size={56} color={colors.calendarLine} />
          <Text style={styles.title}>No Notifications</Text>
          <Text style={styles.body}>
            We’ll let you know when there will be something to update you.
          </Text>
        </View>
      )}
    </WhiteScreen>
  );
}

const styles = StyleSheet.create({
  error: {
    marginTop: 60,
    paddingHorizontal: 24,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
  readAll: {
    alignSelf: 'flex-end',
    marginTop: 14,
    marginRight: 18,
  },
  readAllText: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.primary,
  },
  list: {
    gap: 12,
    padding: 18,
  },
  item: {
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.white,
  },
  unread: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  itemTitle: {
    fontFamily: fonts.formSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.black,
  },
  itemBody: {
    marginTop: 3,
    fontFamily: fonts.form,
    fontSize: 14,
    lineHeight: 19,
    color: colors.textBody,
  },
  itemDate: {
    marginTop: 6,
    fontFamily: fonts.form,
    fontSize: 12,
    color: colors.textSecondary,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 45,
    paddingBottom: 60,
  },
  title: {
    marginTop: 40,
    fontFamily: fonts.formSemiBold,
    fontSize: 16,
    lineHeight: 20,
    color: colors.calendarBorder,
  },
  body: {
    marginTop: 12,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 16,
    lineHeight: 22,
    color: colors.calendarHeading,
  },
});
