import React, {useState} from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import SearchIcon from '../../assets/images/Profile/search.svg';
import Avatar from '../../components/Avatar';
import BottomNav from '../../components/BottomNav';
import GradientScreen from '../../components/GradientScreen';
import useLoaded from '../../hooks/useLoaded';
import {openTab, showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {ChatKind, getChats} from '../../services/chats';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Chats'>;
type Filter = ChatKind | 'All chats';

const FILTERS: Filter[] = ['Groups', 'Rides', 'All chats', 'Personal'];

export default function ChatsScreen({navigation}: Props) {
  const chats = useLoaded(getChats);
  const [filter, setFilter] = useState<Filter>('All chats');

  const visible = chats?.filter(
    ({kind}) => filter === 'All chats' || kind === filter,
  );

  return (
    <GradientScreen>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          Recent Chats
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Search"
          hitSlop={12}
          onPress={() => showComingSoon('Search')}>
          <SearchIcon />
        </TouchableOpacity>
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}>
          {FILTERS.map(item => {
            const selected = item === filter;
            return (
              <TouchableOpacity
                key={item}
                accessibilityRole="button"
                accessibilityLabel={item}
                accessibilityState={{selected}}
                style={[styles.filter, selected && styles.filterSelected]}
                onPress={() => setFilter(item)}>
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.filterTextSelected,
                  ]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Calls"
            style={[styles.filter, styles.calls]}
            onPress={() => navigation.navigate('RecentCalls')}>
            <Text style={styles.filterTextSelected}>Calls</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <FlatList
        style={styles.list}
        data={visible ?? []}
        keyExtractor={item => item.id}
        renderItem={({item}) => {
          const last = item.messages[item.messages.length - 1];
          return (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Chat with ${item.name}`}
              style={[styles.row, item.unread > 0 && styles.rowUnread]}
              onPress={() => navigation.navigate('Chat', {chatId: item.id})}>
              <Avatar name={item.name} size={48} />
              <View style={styles.rowBody}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.preview} numberOfLines={1}>
                  {last?.text}
                </Text>
              </View>
              <View style={styles.rowEnd}>
                <Text style={styles.time}>{last?.time}</Text>
                {item.unread > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.unread}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          visible ? <Text style={styles.empty}>No chats here yet</Text> : null
        }
      />
      <BottomNav active="Chats" onTabPress={tab => openTab(navigation, tab)} />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingHorizontal: 16,
  },
  title: {
    fontFamily: fonts.formMedium,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  filters: {
    gap: 14,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  filter: {
    height: 28,
    paddingHorizontal: 9,
    borderRadius: 4,
    justifyContent: 'center',
    backgroundColor: colors.white,
    elevation: 2,
  },
  filterSelected: {
    backgroundColor: colors.primary,
  },
  calls: {
    backgroundColor: colors.moneyOut,
  },
  filterText: {
    fontFamily: fonts.form,
    fontSize: 12,
    color: colors.textMuted,
  },
  filterTextSelected: {
    fontFamily: fonts.form,
    fontSize: 12,
    color: colors.white,
  },
  list: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
    marginBottom: 12,
    marginHorizontal: 8,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  rowUnread: {
    backgroundColor: colors.primarySoft,
  },
  rowBody: {
    flex: 1,
    marginHorizontal: 16,
  },
  name: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  preview: {
    marginTop: 4,
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  rowEnd: {
    alignItems: 'flex-end',
    alignSelf: 'stretch',
    paddingTop: 10,
    gap: 5,
  },
  time: {
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  badgeText: {
    fontFamily: fonts.formMedium,
    fontSize: 12,
    color: colors.white,
  },
  empty: {
    marginTop: 60,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
